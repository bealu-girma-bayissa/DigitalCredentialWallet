"""
Service for managing public credential sharing.
Handles share token generation, QR code generation, and public verification.
"""

import json
import qrcode
from io import BytesIO
from base64 import b64encode
from typing import Optional, Dict, Any
from django.utils import timezone
from django.core.exceptions import ValidationError

from ..models import Credential
from verification.services.engine import VerificationEngine


class CredentialSharingService:
    """Service for managing credential sharing and public access."""
    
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
        try:
            credential = Credential.objects.get(
                share_token=share_token,
                is_shareable=True,
                status=Credential.Status.ACTIVE
            )
            
            # Check expiration
            if credential.expires_at and credential.expires_at < timezone.now():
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
            'holder_did': credential.holder_did,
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
        
        # Verify the credential
        verification_result = engine.verify_credential(
            credential_jwt=credential.credential_jwt,
            holder_did=credential.holder_did,
            issuer_did=credential.issuer_did,
        )
        
        return {
            'is_valid': verification_result.get('is_valid', False),
            'issuer_accredited': verification_result.get('issuer_accredited', False),
            'not_revoked': verification_result.get('not_revoked', False),
            'signature_valid': verification_result.get('signature_valid', False),
            'not_expired': verification_result.get('not_expired', False),
            'verification_timestamp': timezone.now().isoformat(),
            'details': verification_result,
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
