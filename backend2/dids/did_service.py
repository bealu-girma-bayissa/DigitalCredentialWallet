"""
DID Generation, Publication, and Resolution Services.
"""

import json
import logging
from typing import Optional, Dict, Any
from datetime import datetime
import requests
from django.contrib.auth.models import User
from django.db import transaction

from organizations.models import Organization
from common.crypto_utils import KeyGenerationService
from .models import DID, DIDDocument, DIDKey, DIDServiceEndpoint, KeyRotationEvent

logger = logging.getLogger(__name__)


class DIDGenerationService:
    """Generates DIDs for issuers and holders."""
    
    @staticmethod
    @transaction.atomic
    def generate_issuer_did(
        organization: Organization,
        method: str = "web",
        domain: str = None
    ) -> DID:
        """Generate a DID for an issuer organization."""
        try:
            if method == "web" and not domain:
                domain = organization.website or f"{organization.name.lower().replace(' ', '-')}.example.com"
            
            # Generate DID string
            if method == "web":
                did_string = f"did:web:{domain}:issuer:{organization.id}"
            elif method == "ion":
                did_string = f"did:ion:EiA{organization.id}"
            else:
                raise ValueError(f"Unsupported DID method: {method}")
            
            # Create DID record
            did = DID.objects.create(
                did_string=did_string,
                method=method,
                owner_organization=organization,
                metadata={"domain": domain} if domain else {}
            )
            
            logger.info(f"Generated issuer DID: {did_string}")
            return did
            
        except Exception as e:
            logger.error(f"Failed to generate issuer DID: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def generate_holder_did(
        user: User,
        method: str = "key"
    ) -> DID:
        """Generate a DID for a holder wallet."""
        try:
            # Generate DID string
            if method == "key":
                did_string = f"did:key:z6Mk{user.id}"
            elif method == "web":
                did_string = f"did:web:example.com:holder:{user.id}"
            else:
                raise ValueError(f"Unsupported DID method: {method}")
            
            # Create DID record
            did = DID.objects.create(
                did_string=did_string,
                method=method,
                owner_user=user
            )
            
            logger.info(f"Generated holder DID: {did_string}")
            return did
            
        except Exception as e:
            logger.error(f"Failed to generate holder DID: {str(e)}")
            raise


class DIDDocumentService:
    """Manages DID document creation and updates."""
    
    @staticmethod
    @transaction.atomic
    def create_did_document(
        did: DID,
        public_key_pem: str,
        key_id: str = None,
        service_endpoints: list = None
    ) -> DIDDocument:
        """Create a DID document."""
        try:
            if not key_id:
                key_id = f"{did.did_string}#key-1"
            
            # Create DID key
            did_key = DIDKey.objects.create(
                did_document=None,  # Will be set after document creation
                key_id=key_id,
                key_type="Ed25519VerificationKey2020",
                public_key_pem=public_key_pem,
                purposes=["authentication", "assertionMethod"]
            )
            
            # Build DID document
            document_json = {
                "@context": [
                    "https://www.w3.org/ns/did/v1",
                    "https://w3id.org/security/suites/ed25519-2020/v1"
                ],
                "id": did.did_string,
                "publicKey": [
                    {
                        "id": key_id,
                        "type": "Ed25519VerificationKey2020",
                        "controller": did.did_string,
                        "publicKeyPem": public_key_pem
                    }
                ],
                "authentication": [key_id],
                "assertionMethod": [key_id],
                "created": datetime.utcnow().isoformat() + "Z",
                "updated": datetime.utcnow().isoformat() + "Z"
            }
            
            # Create DID document
            did_document = DIDDocument.objects.create(
                did=did,
                document_json=document_json
            )
            
            # Update DID key reference
            did_key.did_document = did_document
            did_key.save()
            
            # Add service endpoints if provided
            if service_endpoints:
                for endpoint in service_endpoints:
                    DIDServiceEndpoint.objects.create(
                        did_document=did_document,
                        service_id=endpoint.get("id"),
                        service_type=endpoint.get("type"),
                        endpoint_url=endpoint.get("url")
                    )
                    document_json["service"] = [
                        {
                            "id": ep.service_id,
                            "type": ep.service_type,
                            "serviceEndpoint": ep.endpoint_url
                        }
                        for ep in did_document.service_endpoints.all()
                    ]
                    did_document.document_json = document_json
                    did_document.save()
            
            logger.info(f"Created DID document for {did.did_string}")
            return did_document
            
        except Exception as e:
            logger.error(f"Failed to create DID document: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def rotate_key(
        did: DID,
        old_key_id: str,
        new_public_key_pem: str,
        reason: str = None
    ) -> tuple:
        """Rotate a key in a DID document."""
        try:
            did_document = did.document
            
            # Create new key
            new_key_id = f"{did.did_string}#key-{did.key_rotations.count() + 2}"
            new_key = DIDKey.objects.create(
                did_document=did_document,
                key_id=new_key_id,
                key_type="Ed25519VerificationKey2020",
                public_key_pem=new_public_key_pem,
                purposes=["authentication", "assertionMethod"]
            )
            
            # Mark old key as inactive
            old_key = DIDKey.objects.get(did_document=did_document, key_id=old_key_id)
            old_key.is_active = False
            old_key.revoked_at = datetime.utcnow()
            old_key.save()
            
            # Update DID document
            document_json = did_document.document_json
            document_json["publicKey"] = [
                {
                    "id": k.key_id,
                    "type": k.key_type,
                    "controller": did.did_string,
                    "publicKeyPem": k.public_key_pem,
                    "revoked": k.revoked_at.isoformat() + "Z" if k.revoked_at else None
                }
                for k in did_document.keys.all()
            ]
            document_json["updated"] = datetime.utcnow().isoformat() + "Z"
            did_document.document_json = document_json
            did_document.save()
            
            # Record rotation event
            KeyRotationEvent.objects.create(
                did=did,
                old_key_id=old_key_id,
                new_key_id=new_key_id,
                reason=reason
            )
            
            logger.info(f"Rotated key for {did.did_string}")
            return old_key, new_key
            
        except Exception as e:
            logger.error(f"Failed to rotate key: {str(e)}")
            raise


class DIDPublicationService:
    """Publishes DID documents to stable endpoints."""
    
    @staticmethod
    @transaction.atomic
    def publish_did_document(did: DID) -> Dict[str, Any]:
        """Publish a DID document."""
        try:
            did_document = did.document
            
            # Generate publication URL
            if did.method == "web":
                domain = did.metadata.get("domain", "example.com")
                publication_url = f"https://{domain}/.well-known/did.json"
            else:
                publication_url = f"https://resolver.example.com/dids/{did.did_string}"
            
            # Mark as published
            did.is_published = True
            did.published_at = datetime.utcnow()
            did.publication_url = publication_url
            did.save()
            
            did_document.is_published = True
            did_document.published_at = datetime.utcnow()
            did_document.publication_url = publication_url
            did_document.save()
            
            logger.info(f"Published DID document: {publication_url}")
            return {
                "url": publication_url,
                "timestamp": did.published_at.isoformat(),
                "did": did.did_string
            }
            
        except Exception as e:
            logger.error(f"Failed to publish DID document: {str(e)}")
            raise


class DIDResolutionService:
    """Resolves DIDs to their documents."""
    
    @staticmethod
    def resolve_did(did_string: str, timeout: int = 5) -> Optional[Dict[str, Any]]:
        """Resolve a DID to its document."""
        try:
            # Try local resolution first
            try:
                did = DID.objects.get(did_string=did_string)
                if did.document and did.document.is_published:
                    return did.document.document_json
            except DID.DoesNotExist:
                pass
            
            # Try external resolution
            if did_string.startswith("did:web:"):
                return DIDResolutionService._resolve_did_web(did_string, timeout)
            
            logger.warning(f"Could not resolve DID: {did_string}")
            return None
            
        except Exception as e:
            logger.error(f"Failed to resolve DID: {str(e)}")
            return None
    
    @staticmethod
    def _resolve_did_web(did_string: str, timeout: int = 5) -> Optional[Dict[str, Any]]:
        """Resolve a did:web DID."""
        try:
            # Parse did:web
            parts = did_string.replace("did:web:", "").split(":")
            domain = parts[0]
            
            # Fetch DID document
            url = f"https://{domain}/.well-known/did.json"
            response = requests.get(url, timeout=timeout)
            response.raise_for_status()
            
            return response.json()
            
        except Exception as e:
            logger.error(f"Failed to resolve did:web: {str(e)}")
            return None
    
    @staticmethod
    def get_public_key_from_did(did_string: str, key_id: str = None) -> Optional[str]:
        """Extract public key from resolved DID document."""
        try:
            document = DIDResolutionService.resolve_did(did_string)
            if not document:
                return None
            
            # Find key
            for key in document.get("publicKey", []):
                if not key_id or key.get("id") == key_id:
                    return key.get("publicKeyPem")
            
            return None
            
        except Exception as e:
            logger.error(f"Failed to get public key from DID: {str(e)}")
            return None
