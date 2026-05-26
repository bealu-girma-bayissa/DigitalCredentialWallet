"""
Service for managing public credential sharing.
Handles share token generation, QR code generation, and public verification.
"""

import json
import qrcode
import re
from io import BytesIO
from base64 import b64encode
from datetime import timedelta
from typing import Optional, Dict, Any
from django.utils import timezone
from django.conf import settings
from django.core.exceptions import ValidationError

from ..models import Credential
from verification.services.engine import VerificationEngine


class CredentialSharingService:
    """Service for managing credential sharing and public access."""
    SHARE_TOKEN_PATTERN = re.compile(r'^[A-Za-z0-9_-]{32,128}$')

    @staticmethod
    def is_valid_share_token(share_token: str) -> bool:
        """Validate share token format to reduce abuse and malformed lookups."""
        if not isinstance(share_token, str):
            return False
        return bool(CredentialSharingService.SHARE_TOKEN_PATTERN.fullmatch(share_token.strip()))

    @staticmethod
    def _get_share_token_ttl_minutes() -> int:
        """Get configured share token TTL in minutes with safe fallback."""
        configured = getattr(settings, 'CREDENTIAL_SHARE_TOKEN_TTL_MINUTES', 60)
        try:
            ttl = int(configured)
        except (TypeError, ValueError):
            ttl = 60
        return max(ttl, 1)

    @staticmethod
    def _is_share_token_expired(credential: Credential) -> bool:
        """Check whether a share token exceeded its allowed age."""
        if not credential.share_created_at:
            return False
        ttl_minutes = CredentialSharingService._get_share_token_ttl_minutes()
        return timezone.now() > (credential.share_created_at + timedelta(minutes=ttl_minutes))

    @staticmethod
    def _mask_holder_did(holder_did: str) -> str:
        """Return a privacy-preserving DID representation for public responses."""
        if not holder_did:
            return ""
        if len(holder_did) <= 18:
            return holder_did
        return f"{holder_did[:12]}...{holder_did[-6:]}"
    
    @staticmethod
    def enable_sharing(credential: Credential, metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Enable public sharing for a credential.
        
        Args:
            credential: The credential to share
            metadata: Optional metadata (title, description, etc.)
            
        Returns:
            The share token
            
        Raises:
            ValidationError: If credential cannot be shared
        """
        if credential.status != Credential.Status.ACTIVE:
            raise ValidationError(f"Cannot share {credential.status} credential")
        
        if credential.expires_at and credential.expires_at < timezone.now():
            raise ValidationError("Cannot share expired credential")
        
        share_token = credential.generate_share_token()
        
        if metadata:
            credential.share_metadata = metadata
        
        credential.save()
        return share_token
    
    @staticmethod
    def disable_sharing(credential: Credential) -> None:
        """
        Disable public sharing for a credential.
        
        Args:
            credential: The credential to stop sharing
        """
        credential.disable_sharing()
        credential.save()
    
    @staticmethod
    def get_shared_credential(share_token: str) -> Optional[Credential]:
        """
        Get a credential by its share token.
        
        Args:
            share_token: The share token
            
        Returns:
            The credential if found and shareable, None otherwise
        """
        if not CredentialSharingService.is_valid_share_token(share_token):
            return None

        try:
            credential = Credential.objects.get(
                share_token=share_token,
                is_shareable=True,
                status=Credential.Status.ACTIVE
            )
            
            # Check expiration
            if credential.expires_at and credential.expires_at < timezone.now():
                return None

            if CredentialSharingService._is_share_token_expired(credential):
                credential.disable_sharing()
                credential.save(update_fields=['is_shareable', 'share_token', 'share_created_at'])
                return None
            
            return credential
        except Credential.DoesNotExist:
            return None
    
    @staticmethod
    def generate_qr_code(credential: Credential, share_url: str) -> str:
        """
        Generate a QR code for a credential.
        
        Args:
            credential: The credential
            share_url: The public share URL
            
        Returns:
            Base64-encoded PNG image of the QR code
        """
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(share_url)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        
        # Convert to base64
        buffer = BytesIO()
        img.save(buffer, format='PNG')
        buffer.seek(0)
        img_base64 = b64encode(buffer.getvalue()).decode()
        
        return f"data:image/png;base64,{img_base64}"
    
    @staticmethod
    def get_public_credential_data(credential: Credential, share_url: str) -> Dict[str, Any]:
        """
        Get public-safe credential data for sharing.
        
        Args:
            credential: The credential
            share_url: The public share URL
            
        Returns:
            Dictionary with public credential data
        """
        # Parse the JWT to extract claims
        try:
            import jwt
            decoded = jwt.decode(
                credential.credential_jwt,
                options={"verify_signature": False}
            )
            claims = decoded.get('vc', {}).get('credentialSubject', {})
        except Exception:
            claims = {}
        
        # Apply selective disclosure if disclosed_claims is specified
        if credential.share_metadata:
            disclosed_claims = credential.share_metadata.get('disclosed_claims')
            if isinstance(disclosed_claims, list):
                # Filter claims (normalize keys to avoid casing/spacing mismatches)
                disclosed_set = {str(c).lower().replace('_', '').replace(' ', '') for c in disclosed_claims}
                filtered_claims = {}
                for k, v in claims.items():
                    norm_k = str(k).lower().replace('_', '').replace(' ', '')
                    if norm_k in disclosed_set:
                        filtered_claims[k] = v
                claims = filtered_claims
        
        # Generate QR code
        qr_code = CredentialSharingService.generate_qr_code(credential, share_url)
        
        return {
            'id': str(credential.id),
            'credential_uuid': str(credential.credential_uuid),
            'type': credential.credential_type.name,
            'issuer': {
                'name': credential.organization.name,
                'did': credential.issuer_did,
            },
            'holder_did': CredentialSharingService._mask_holder_did(credential.holder_did),
            'issued_at': credential.issued_at.isoformat(),
            'expires_at': credential.expires_at.isoformat() if credential.expires_at else None,
            'status': credential.status,
            'claims': claims,
            'share_url': share_url,
            'qr_code': qr_code,
            'metadata': credential.share_metadata,
        }
    
    @staticmethod
    def verify_shared_credential(credential: Credential) -> Dict[str, Any]:
        """
        Verify a shared credential without authentication.
        
        Args:
            credential: The credential to verify
            
        Returns:
            Verification result
        """
        engine = VerificationEngine()
        step_results = engine.verify(credential, context={})

        checks = [r.to_dict() for r in step_results]
        is_valid = bool(step_results) and all(r.success for r in step_results)

        return {
            'is_valid': is_valid,
            'signature_valid': any(
                c['name'] == 'signature_verification' and c['success'] for c in checks
            ),
            'not_revoked': any(
                c['name'] == 'revocation_check' and c['success'] for c in checks
            ),
            'not_expired': any(
                c['name'] == 'expiry_check' and c['success'] for c in checks
            ),
            'issuer_accredited': any(
                c['name'] == 'issuer_status' and c['success'] for c in checks
            ),
            'verification_timestamp': timezone.now().isoformat(),
            'checks': checks,
        }
    
    @staticmethod
    def get_credential_statistics(organization_id: str) -> Dict[str, Any]:
        """
        Get statistics about shared credentials for an organization.
        
        Args:
            organization_id: The organization ID
            
        Returns:
            Statistics dictionary
        """
        credentials = Credential.objects.filter(
            organization_id=organization_id,
            is_shareable=True
        )
        
        total_shared = credentials.count()
        active_shared = credentials.filter(status=Credential.Status.ACTIVE).count()
        revoked_shared = credentials.filter(status=Credential.Status.REVOKED).count()
        
        return {
            'total_shared': total_shared,
            'active_shared': active_shared,
            'revoked_shared': revoked_shared,
            'share_rate': (total_shared / Credential.objects.filter(
                organization_id=organization_id
            ).count() * 100) if total_shared > 0 else 0,
        }
