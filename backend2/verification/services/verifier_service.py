"""
Verifier Service

Service for managing verifier profiles, verification history, and verifier operations.
"""

from typing import Dict, Any, Optional, List
from django.utils import timezone
from django.db.models import Q, Count
from datetime import datetime, timedelta

from verification.models import VerifierProfile, VerificationHistory, VerificationRevocationReason
from credentials.models import Credential


class VerifierService:
    """Service for managing verifier profiles and verification history."""
    
    def create_verifier_profile(
        self,
        user,
        organization_name: str,
        verifier_type: str,
        purpose: str,
        contact_email: str,
        contact_phone: Optional[str] = None,
    ) -> VerifierProfile:
        """
        Create a new verifier profile.
        
        Args:
            user: User instance
            organization_name: Name of the organization
            verifier_type: Type of verifier (employer, institution, auditor, government, other)
            purpose: Purpose for verifying credentials
            contact_email: Contact email
            contact_phone: Contact phone (optional)
            
        Returns:
            VerifierProfile instance
        """
        profile = VerifierProfile.objects.create(
            user=user,
            organization_name=organization_name,
            verifier_type=verifier_type,
            purpose=purpose,
            contact_email=contact_email,
            contact_phone=contact_phone,
        )
        return profile
    
    def get_verifier_profile(self, user) -> Optional[VerifierProfile]:
        """Get verifier profile for a user."""
        try:
            return user.verifier_profile
        except VerifierProfile.DoesNotExist:
            return None
    
    def update_verifier_profile(
        self,
        user,
        **kwargs
    ) -> VerifierProfile:
        """Update verifier profile."""
        profile = self.get_verifier_profile(user)
        if not profile:
            raise ValueError("Verifier profile not found")
        
        for key, value in kwargs.items():
            if hasattr(profile, key):
                setattr(profile, key, value)
        
        profile.save()
        return profile
    
    def record_verification(
        self,
        verifier: VerifierProfile,
        credential: Credential,
        result: str,
        verification_method: str = 'url',
    ) -> VerificationHistory:
        """
        Record a verification in the verifier's history.
        
        Args:
            verifier: VerifierProfile instance
            credential: Credential instance
            result: Verification result (valid, revoked, expired, not_found, invalid)
            verification_method: Method of verification (url, qr, api)
            
        Returns:
            VerificationHistory instance
        """
        # Get credential information
        holder_name = credential.render_metadata.get('holder_name', 'Unknown')
        credential_title = credential.render_metadata.get('template_name', 'Credential')
        issuer_name = credential.organization.name
        issuer_logo_url = credential.organization.logo_url
        
        # Create history record
        history = VerificationHistory.objects.create(
            verifier=verifier,
            credential=credential,
            verified_at=timezone.now(),
            verification_method=verification_method,
            result=result,
            credential_title=credential_title,
            issuer_name=issuer_name,
            issuer_logo_url=issuer_logo_url,
            holder_name=holder_name,
            credential_status=credential.status,
            credential_issued_at=credential.issued_at,
            credential_expires_at=credential.expires_at,
        )
        
        # Increment verifier's total verification count
        verifier.increment_verification_count()
        
        return history
    
    def get_verification_history(
        self,
        verifier: VerifierProfile,
        filters: Optional[Dict[str, Any]] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[List[VerificationHistory], int]:
        """
        Get verification history for a verifier with optional filters.
        
        Args:
            verifier: VerifierProfile instance
            filters: Optional filters (result, issuer_name, start_date, end_date, verification_method)
            limit: Maximum number of records
            offset: Offset for pagination
            
        Returns:
            Tuple of (history list, total count)
        """
        queryset = VerificationHistory.objects.filter(verifier=verifier)
        
        if filters:
            if 'result' in filters and filters['result']:
                queryset = queryset.filter(result=filters['result'])
            
            if 'issuer_name' in filters and filters['issuer_name']:
                queryset = queryset.filter(issuer_name__icontains=filters['issuer_name'])
            
            if 'start_date' in filters and filters['start_date']:
                queryset = queryset.filter(verified_at__gte=filters['start_date'])
            
            if 'end_date' in filters and filters['end_date']:
                queryset = queryset.filter(verified_at__lte=filters['end_date'])
            
            if 'verification_method' in filters and filters['verification_method']:
                queryset = queryset.filter(verification_method=filters['verification_method'])
        
        total_count = queryset.count()
        history = queryset.order_by('-verified_at')[offset:offset + limit]
        
        return list(history), total_count
    
    def get_verification_detail(
        self,
        verifier: VerifierProfile,
        history_id: str,
    ) -> Optional[VerificationHistory]:
        """Get detailed verification history record."""
        try:
            return VerificationHistory.objects.get(
                id=history_id,
                verifier=verifier
            )
        except VerificationHistory.DoesNotExist:
            return None
    
    def get_verifier_dashboard(
        self,
        verifier: VerifierProfile,
    ) -> Dict[str, Any]:
        """
        Get dashboard data for a verifier.
        
        Returns:
            Dictionary with dashboard statistics and recent verifications
        """
        # Get total verifications
        total_verifications = verifier.total_verifications
        
        # Get verifications by result
        verifications_by_result = {}
        for result in ['valid', 'revoked', 'expired', 'not_found', 'invalid']:
            count = VerificationHistory.objects.filter(
                verifier=verifier,
                result=result
            ).count()
            if count > 0:
                verifications_by_result[result] = count
        
        # Get verifications by method
        verifications_by_method = {}
        for method in ['url', 'qr', 'api']:
            count = VerificationHistory.objects.filter(
                verifier=verifier,
                verification_method=method
            ).count()
            if count > 0:
                verifications_by_method[method] = count
        
        # Get recent verifications (last 10)
        recent_verifications = VerificationHistory.objects.filter(
            verifier=verifier
        ).order_by('-verified_at')[:10]
        
        # Get daily statistics (last 30 days)
        thirty_days_ago = timezone.now() - timedelta(days=30)
        daily_stats = {}
        for history in VerificationHistory.objects.filter(
            verifier=verifier,
            verified_at__gte=thirty_days_ago
        ):
            date_key = history.verified_at.date().isoformat()
            if date_key not in daily_stats:
                daily_stats[date_key] = 0
            daily_stats[date_key] += 1
        
        return {
            'total_verifications': total_verifications,
            'verifications_by_result': verifications_by_result,
            'verifications_by_method': verifications_by_method,
            'recent_verifications': recent_verifications,
            'daily_statistics': daily_stats,
            'organization_name': verifier.organization_name,
            'verifier_type': verifier.verifier_type,
        }
    
    def search_verification_history(
        self,
        verifier: VerifierProfile,
        query: str,
        limit: int = 50,
    ) -> List[VerificationHistory]:
        """
        Search verification history by credential title, holder name, or issuer name.
        
        Args:
            verifier: VerifierProfile instance
            query: Search query
            limit: Maximum number of results
            
        Returns:
            List of matching verification history records
        """
        return VerificationHistory.objects.filter(
            verifier=verifier
        ).filter(
            Q(credential_title__icontains=query) |
            Q(holder_name__icontains=query) |
            Q(issuer_name__icontains=query)
        ).order_by('-verified_at')[:limit]
    
    def get_verification_statistics(
        self,
        verifier: VerifierProfile,
    ) -> Dict[str, Any]:
        """
        Get comprehensive verification statistics for a verifier.
        
        Returns:
            Dictionary with various statistics
        """
        history = VerificationHistory.objects.filter(verifier=verifier)
        
        # Count by result
        result_counts = history.values('result').annotate(count=Count('id'))
        verifications_by_result = {item['result']: item['count'] for item in result_counts}
        
        # Count by method
        method_counts = history.values('verification_method').annotate(count=Count('id'))
        verifications_by_method = {item['verification_method']: item['count'] for item in method_counts}
        
        # Count by issuer
        issuer_counts = history.values('issuer_name').annotate(count=Count('id')).order_by('-count')[:10]
        top_issuers = {item['issuer_name']: item['count'] for item in issuer_counts}
        
        # Get date range
        first_verification = history.order_by('verified_at').first()
        last_verification = history.order_by('-verified_at').first()
        
        return {
            'total_verifications': verifier.total_verifications,
            'verifications_by_result': verifications_by_result,
            'verifications_by_method': verifications_by_method,
            'top_issuers': top_issuers,
            'first_verification_at': first_verification.verified_at if first_verification else None,
            'last_verification_at': last_verification.verified_at if last_verification else None,
        }
    
    def record_revocation_reason(
        self,
        credential: Credential,
        reason: str,
        revoked_by=None,
    ) -> VerificationRevocationReason:
        """
        Record the reason for revoking a credential.
        
        Args:
            credential: Credential instance
            reason: Reason for revocation
            revoked_by: User who revoked the credential
            
        Returns:
            VerificationRevocationReason instance
        """
        revocation_reason, created = VerificationRevocationReason.objects.update_or_create(
            credential=credential,
            defaults={
                'reason': reason,
                'revoked_by': revoked_by,
                'revoked_at': timezone.now(),
            }
        )
        return revocation_reason
    
    def get_revocation_reason(
        self,
        credential: Credential,
    ) -> Optional[VerificationRevocationReason]:
        """Get revocation reason for a credential."""
        try:
            return credential.revocation_reason
        except VerificationRevocationReason.DoesNotExist:
            return None

