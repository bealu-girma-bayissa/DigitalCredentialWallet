"""
Credential Verification Service

Service for verifying credentials via verification URLs and tracking verification activity.
Handles credential status checks, verification logging, and verification statistics.
"""

from __future__ import annotations

from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
from django.utils import timezone
from django.db import transaction

from credentials.models import Credential, CredentialVerification, CredentialVerificationLog
from verification.services.engine import VerificationEngine


class CredentialVerificationService:
    """Service for verifying credentials and tracking verification activity."""
    
    def __init__(self):
        self.verification_engine = VerificationEngine()
    
    def verify_credential_by_token(
        self,
        verification_token: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        verification_method: str = 'url',
    ) -> Dict[str, Any]:
        """
        Verify a credential using a verification token.
        
        Args:
            verification_token: Unique verification token
            ip_address: IP address of verifier (for logging)
            user_agent: User agent of verifier (for logging)
            verification_method: Method of verification (url, qr, api, manual)
            
        Returns:
            Dictionary with verification result:
            {
                'valid': bool,
                'credential_id': str,
                'status': 'active' | 'revoked' | 'expired' | 'invalid',
                'issued_at': datetime,
                'expires_at': datetime (if applicable),
                'issuer_info': {...},
                'verification_count': int,
                'verification_rules': [...]
            }
        """
        try:
            # Get credential verification record
            verification = CredentialVerification.objects.get(
                verification_token=verification_token
            )
            
            if not verification.is_verifiable:
                return self._create_verification_response(
                    credential=verification.credential,
                    valid=False,
                    status='invalid',
                    verification=verification,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    verification_method=verification_method,
                )
            
            credential = verification.credential
            
            # Run verification rules
            verification_results = self.verification_engine.verify(
                credential=credential,
                context={
                    'verification_method': verification_method,
                    'ip_address': ip_address,
                }
            )
            
            # Determine overall validity
            is_valid = all(result.passed for result in verification_results)
            
            # Determine credential status
            status = self._get_credential_status(credential, verification_results)
            
            # Log verification
            self._log_verification(
                credential=credential,
                verification=verification,
                is_valid=is_valid,
                status=status,
                ip_address=ip_address,
                user_agent=user_agent,
                verification_method=verification_method,
            )
            
            # Increment verification count
            verification.increment_verification_count()
            
            return self._create_verification_response(
                credential=credential,
                valid=is_valid,
                status=status,
                verification=verification,
                verification_results=verification_results,
                ip_address=ip_address,
                user_agent=user_agent,
                verification_method=verification_method,
            )
        
        except CredentialVerification.DoesNotExist:
            return {
                'valid': False,
                'status': 'invalid',
                'error': 'Invalid verification token',
            }
        except Exception as e:
            return {
                'valid': False,
                'status': 'error',
                'error': str(e),
            }
    
    def verify_credential_by_id(
        self,
        credential_id: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Verify a credential by its ID (for API verification).
        
        Args:
            credential_id: Credential UUID
            ip_address: IP address of verifier
            user_agent: User agent of verifier
            
        Returns:
            Verification result dictionary
        """
        try:
            credential = Credential.objects.get(id=credential_id)
            
            # Run verification rules
            verification_results = self.verification_engine.verify(
                credential=credential,
                context={
                    'verification_method': 'api',
                    'ip_address': ip_address,
                }
            )
            
            # Determine overall validity
            is_valid = all(result.passed for result in verification_results)
            status = self._get_credential_status(credential, verification_results)
            
            # Log verification
            self._log_verification(
                credential=credential,
                is_valid=is_valid,
                status=status,
                ip_address=ip_address,
                user_agent=user_agent,
                verification_method='api',
            )
            
            # Update verification tracking if exists
            try:
                verification = credential.verification_tracking
                verification.increment_verification_count()
            except CredentialVerification.DoesNotExist:
                pass
            
            return self._create_verification_response(
                credential=credential,
                valid=is_valid,
                status=status,
                verification_results=verification_results,
                ip_address=ip_address,
                user_agent=user_agent,
                verification_method='api',
            )
        
        except Credential.DoesNotExist:
            return {
                'valid': False,
                'status': 'invalid',
                'error': 'Credential not found',
            }
        except Exception as e:
            return {
                'valid': False,
                'status': 'error',
                'error': str(e),
            }
    
    def get_verification_status(
        self,
        credential_id: str,
    ) -> Dict[str, Any]:
        """
        Get current verification status of a credential.
        
        Args:
            credential_id: Credential UUID
            
        Returns:
            Verification status dictionary
        """
        try:
            credential = Credential.objects.get(id=credential_id)
            
            try:
                verification = credential.verification_tracking
                return {
                    'credential_id': str(credential.id),
                    'status': credential.status,
                    'is_verifiable': verification.is_verifiable,
                    'verification_count': verification.verification_count,
                    'last_verified_at': verification.last_verified_at,
                    'issued_at': credential.issued_at,
                    'expires_at': credential.expires_at,
                    'issuer_info': {
                        'organization_id': str(credential.organization.id),
                        'organization_name': credential.organization.name,
                        'issuer_id': str(credential.organization.issuer_id) if credential.organization.issuer_id else None,
                    }
                }
            except CredentialVerification.DoesNotExist:
                return {
                    'credential_id': str(credential.id),
                    'status': credential.status,
                    'is_verifiable': True,
                    'verification_count': 0,
                    'last_verified_at': None,
                    'issued_at': credential.issued_at,
                    'expires_at': credential.expires_at,
                    'issuer_info': {
                        'organization_id': str(credential.organization.id),
                        'organization_name': credential.organization.name,
                        'issuer_id': str(credential.organization.issuer_id) if credential.organization.issuer_id else None,
                    }
                }
        
        except Credential.DoesNotExist:
            return {
                'valid': False,
                'error': 'Credential not found',
            }
    
    def get_verification_history(
        self,
        credential_id: str,
        limit: int = 100,
    ) -> List[Dict[str, Any]]:
        """
        Get verification history for a credential.
        
        Args:
            credential_id: Credential UUID
            limit: Maximum number of records to return
            
        Returns:
            List of verification log entries
        """
        try:
            credential = Credential.objects.get(id=credential_id)
            
            logs = CredentialVerificationLog.objects.filter(
                credential=credential
            ).order_by('-verified_at')[:limit]
            
            return [
                {
                    'verified_at': log.verified_at,
                    'verification_method': log.verification_method,
                    'is_valid': log.is_valid,
                    'verification_status': log.verification_status,
                    'ip_address': log.ip_address,
                }
                for log in logs
            ]
        
        except Credential.DoesNotExist:
            return []
    
    def get_verification_statistics(
        self,
        credential_id: str,
    ) -> Dict[str, Any]:
        """
        Get verification statistics for a credential.
        
        Args:
            credential_id: Credential UUID
            
        Returns:
            Verification statistics dictionary
        """
        try:
            credential = Credential.objects.get(id=credential_id)
            
            try:
                verification = credential.verification_tracking
            except CredentialVerification.DoesNotExist:
                return {
                    'credential_id': str(credential.id),
                    'total_verifications': 0,
                    'verifications_by_method': {},
                    'verifications_by_status': {},
                    'last_verified_at': None,
                }
            
            # Get verification logs
            logs = CredentialVerificationLog.objects.filter(credential=credential)
            
            # Count by method
            verifications_by_method = {}
            for method in ['url', 'qr', 'api', 'manual']:
                count = logs.filter(verification_method=method).count()
                if count > 0:
                    verifications_by_method[method] = count
            
            # Count by status
            verifications_by_status = {}
            for status in ['active', 'revoked', 'expired', 'invalid']:
                count = logs.filter(verification_status=status).count()
                if count > 0:
                    verifications_by_status[status] = count
            
            # Get daily statistics (last 30 days)
            thirty_days_ago = timezone.now() - timedelta(days=30)
            daily_stats = {}
            for log in logs.filter(verified_at__gte=thirty_days_ago):
                date_key = log.verified_at.date().isoformat()
                if date_key not in daily_stats:
                    daily_stats[date_key] = 0
                daily_stats[date_key] += 1
            
            return {
                'credential_id': str(credential.id),
                'total_verifications': verification.verification_count,
                'verifications_by_method': verifications_by_method,
                'verifications_by_status': verifications_by_status,
                'daily_statistics': daily_stats,
                'last_verified_at': verification.last_verified_at,
                'first_verified_at': logs.order_by('verified_at').first().verified_at if logs.exists() else None,
            }
        
        except Credential.DoesNotExist:
            return {}
    
    # Private helper methods
    
    def _get_credential_status(
        self,
        credential: Credential,
        verification_results: List[Any],
    ) -> str:
        """Determine credential status from verification results."""
        if credential.status == Credential.Status.REVOKED:
            return 'revoked'
        elif credential.status == Credential.Status.EXPIRED:
            return 'expired'
        elif credential.expires_at and timezone.now() > credential.expires_at:
            return 'expired'
        elif all(result.passed for result in verification_results):
            return 'active'
        else:
            return 'invalid'
    
    def _log_verification(
        self,
        credential: Credential,
        is_valid: bool,
        status: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        verification_method: str = 'url',
        verification: Optional[CredentialVerification] = None,
    ) -> CredentialVerificationLog:
        """Log a verification event."""
        return CredentialVerificationLog.objects.create(
            credential=credential,
            verified_at=timezone.now(),
            verification_method=verification_method,
            ip_address=ip_address,
            user_agent=user_agent,
            is_valid=is_valid,
            verification_status=status,
        )
    
    def _create_verification_response(
        self,
        credential: Credential,
        valid: bool,
        status: str,
        verification: Optional[CredentialVerification] = None,
        verification_results: Optional[List[Any]] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        verification_method: str = 'url',
    ) -> Dict[str, Any]:
        """Create a verification response dictionary."""
        response = {
            'valid': valid,
            'credential_id': str(credential.id),
            'credential_uuid': str(credential.credential_uuid),
            'status': status,
            'issued_at': credential.issued_at,
            'expires_at': credential.expires_at,
            'issuer_info': {
                'organization_id': str(credential.organization.id),
                'organization_name': credential.organization.name,
                'issuer_id': str(credential.organization.issuer_id) if credential.organization.issuer_id else None,
                'logo_url': credential.organization.logo_url,
                'seal_url': credential.organization.seal_url,
                'brand_color': credential.organization.brand_color,
            },
        }
        
        if verification:
            response['verification_count'] = verification.verification_count
            response['last_verified_at'] = verification.last_verified_at
        
        if verification_results:
            response['verification_rules'] = [
                {
                    'rule': result.rule_name,
                    'passed': result.passed,
                    'message': result.message,
                }
                for result in verification_results
            ]
        
        return response
