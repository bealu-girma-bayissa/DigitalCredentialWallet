"""
DID Generation, Document Management, and Resolution Services.

Implements W3C DID specification for issuer and holder DIDs.
"""

import json
import logging
import uuid as uuid_lib
from typing import Optional, Dict, Any, Tuple
from datetime import datetime
from urllib.parse import quote

from django.db import transaction
from django.conf import settings
from django.contrib.auth import get_user_model

from common.crypto_utils import KeyGenerationService, KeyStorageService
from common.key_storage import KeyStorageManager
from organizations.models import Organization
from .models import DID, DIDDocument, DIDKey, DIDServiceEndpoint, KeyRotationEvent

logger = logging.getLogger(__name__)
User = get_user_model()


class DIDGenerationService:
    """Generates DIDs for issuers and holders using W3C specification."""
    
    # Supported DID methods
    METHOD_WEB = "web"
    METHOD_ION = "ion"
    METHOD_KEY = "key"
    
    # Supported key algorithms
    ALGORITHM_ED25519 = "Ed25519"
    ALGORITHM_SECP256K1 = "secp256k1"
    ALGORITHM_RSA = "RSA"
    SUPPORTED_KEY_ALGORITHMS = (ALGORITHM_ED25519,)
    
    @staticmethod
    @transaction.atomic
    def generate_issuer_did(
        organization: Organization,
        method: str = METHOD_WEB,
        domain: str = None,
        key_algorithm: str = ALGORITHM_ED25519
    ) -> Tuple[DID, str, str]:
        """
        Generate a DID for an issuer organization.
        
        Args:
            organization: Organization instance
            method: DID method (web, ion)
            domain: Domain for did:web (required for web method)
            key_algorithm: Key algorithm (Ed25519, secp256k1, RSA)
            
        Returns:
            Tuple[DID, public_key_pem, private_key_pem]
            
        Raises:
            ValueError: If parameters are invalid
            
        Preconditions:
            - organization exists
            - method is supported
            - domain is valid for web method
            
        Postconditions:
            - DID is created and stored
            - Keypair is generated
            - Keys are stored securely
        """
        try:
            # Validate method
            if method not in [DIDGenerationService.METHOD_WEB, DIDGenerationService.METHOD_ION]:
                raise ValueError(f"Unsupported DID method for issuer: {method}")
            DIDGenerationService.validate_key_algorithm(key_algorithm)
            
            # Generate DID string
            if method == DIDGenerationService.METHOD_WEB:
                if not domain:
                    domain = organization.website or f"{organization.name.lower().replace(' ', '-')}.example.com"
                # Format: did:web:domain:issuer:org-id
                did_string = f"did:web:{domain}:issuer:{organization.id}"
            elif method == DIDGenerationService.METHOD_ION:
                # Format: did:ion:identifier
                identifier = str(organization.id)[:16]
                did_string = f"did:ion:{identifier}"
            
            # Generate keypair
            keypair = DIDGenerationService.generate_keypair(key_algorithm)
            
            # Create DID record
            did = DID.objects.create(
                did_string=did_string,
                method=method,
                owner_organization=organization,
                metadata={
                    "domain": domain if method == DIDGenerationService.METHOD_WEB else None,
                    "key_algorithm": key_algorithm,
                    "issuer": True
                }
            )
            
            # Store keypair securely
            key_id = f"{did_string}#key-1"
            KeyStorageManager.store_private_key(
                key_id=key_id,
                private_key_pem=keypair[1],
                owner=organization,
                key_type=key_algorithm,
                purpose="signing",
                created_by=None
            )
            
            logger.info(f"Generated issuer DID: {did_string} for {organization.name}")
            return did, keypair[0], keypair[1]
            
        except Exception as e:
            logger.error(f"Failed to generate issuer DID: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def generate_holder_did(
        user: User,
        method: str = METHOD_KEY,
        key_algorithm: str = ALGORITHM_ED25519
    ) -> Tuple[DID, str, str]:
        """
        Generate a DID for a holder wallet.
        
        Args:
            user: User instance
            method: DID method (key, web)
            key_algorithm: Key algorithm
            
        Returns:
            Tuple[DID, public_key_pem, private_key_pem]
            
        Raises:
            ValueError: If parameters are invalid
            
        Preconditions:
            - user exists
            - method is supported
            
        Postconditions:
            - DID is created and stored
            - Keypair is generated
            - Keys are stored securely
        """
        try:
            # Validate method
            if method not in [DIDGenerationService.METHOD_KEY, DIDGenerationService.METHOD_WEB]:
                raise ValueError(f"Unsupported DID method for holder: {method}")
            DIDGenerationService.validate_key_algorithm(key_algorithm)
            
            # Generate keypair
            keypair = DIDGenerationService.generate_keypair(key_algorithm)
            
            # Generate DID string
            if method == DIDGenerationService.METHOD_KEY:
                from common.did_key import generate_did_key_from_public_key_pem
                did_string = generate_did_key_from_public_key_pem(keypair[0])
            elif method == DIDGenerationService.METHOD_WEB:
                # Format: did:web:example.com:holder:user-id
                domain = getattr(settings, 'DID_WEB_DOMAIN', 'example.com')
                did_string = f"did:web:{domain}:holder:{user.id}"
            
            # Create DID record
            did = DID.objects.create(
                did_string=did_string,
                method=method,
                owner_user=user,
                metadata={
                    "key_algorithm": key_algorithm,
                    "holder": True
                }
            )
            
            # Store keypair securely
            key_id = f"{did_string}#key-1"
            KeyStorageManager.store_private_key(
                key_id=key_id,
                private_key_pem=keypair[1],
                owner=user,
                key_type=key_algorithm,
                purpose="signing",
                created_by=user
            )
            
            logger.info(f"Generated holder DID: {did_string} for user {user.email}")
            return did, keypair[0], keypair[1]
            
        except Exception as e:
            logger.error(f"Failed to generate holder DID: {str(e)}")
            raise
    
    @staticmethod
    def generate_keypair(algorithm: str = ALGORITHM_ED25519) -> Tuple[str, str]:
        """
        Generate a keypair for the specified algorithm.
        
        Args:
            algorithm: Key algorithm (Ed25519, secp256k1, RSA)
            
        Returns:
            Tuple[public_key_pem, private_key_pem]
            
        Raises:
            ValueError: If algorithm is not supported
            
        Preconditions:
            - algorithm is supported
            
        Postconditions:
            - Returns valid keypair in PEM format
        """
        DIDGenerationService.validate_key_algorithm(algorithm)
        if algorithm == DIDGenerationService.ALGORITHM_ED25519:
            keypair = KeyGenerationService.generate_ed25519_keypair()
            return keypair.public_key_pem, keypair.private_key_pem
        raise ValueError(f"Unsupported key algorithm: {algorithm}")

    @staticmethod
    def validate_key_algorithm(algorithm: str) -> None:
        """Fail fast for algorithms that the service does not currently support."""
        if algorithm not in DIDGenerationService.SUPPORTED_KEY_ALGORITHMS:
            supported = ', '.join(DIDGenerationService.SUPPORTED_KEY_ALGORITHMS)
            raise ValueError(
                f"Unsupported key algorithm: {algorithm}. Supported algorithms: {supported}"
            )
    
    @staticmethod
    def create_key_id(did_string: str, key_index: int = 1, custom_id: str = None) -> str:
        """
        Create a key ID for a DID.
        
        Args:
            did_string: DID string
            key_index: Key index (default 1)
            custom_id: Custom key ID (optional)
            
        Returns:
            str: Key ID in format {did}#{id}
            
        Preconditions:
            - did_string is valid
            - key_index is positive
            
        Postconditions:
            - Returns unique key ID
        """
        if custom_id:
            return f"{did_string}#{custom_id}"
        else:
            return f"{did_string}#key-{key_index}"


class DIDDocumentService:
    """Manages DID document creation, updates, and versioning."""
    
    @staticmethod
    @transaction.atomic
    def create_did_document(
        did: DID,
        public_key_pem: str,
        key_id: str = None,
        key_type: str = "Ed25519VerificationKey2020",
        service_endpoints: list = None
    ) -> DIDDocument:
        """
        Create a DID document.
        
        Args:
            did: DID instance
            public_key_pem: Public key in PEM format
            key_id: Key ID (auto-generated if not provided)
            key_type: Key type (Ed25519VerificationKey2020, etc.)
            service_endpoints: List of service endpoints
            
        Returns:
            DIDDocument: Created document
            
        Raises:
            ValueError: If parameters are invalid
            
        Preconditions:
            - did exists
            - public_key_pem is valid PEM format
            
        Postconditions:
            - DIDDocument is created
            - DIDKey records are created
            - DIDServiceEndpoint records are created
        """
        try:
            if not key_id:
                key_id = f"{did.did_string}#key-1"
            
            # Build DID document (JSON-LD format)
            document_json = {
                "@context": [
                    "https://www.w3.org/ns/did/v1",
                    "https://w3id.org/security/suites/ed25519-2020/v1"
                ],
                "id": did.did_string,
                "publicKey": [
                    {
                        "id": key_id,
                        "type": key_type,
                        "controller": did.did_string,
                        "publicKeyPem": public_key_pem
                    }
                ],
                "authentication": [key_id],
                "assertionMethod": [key_id],
                "created": datetime.utcnow().isoformat() + "Z",
                "updated": datetime.utcnow().isoformat() + "Z"
            }
            
            # Create DID document first
            did_document = DIDDocument.objects.create(
                did=did,
                document_json=document_json
            )
            
            # Create DID key record after document exists
            did_key = DIDKey.objects.create(
                did_document=did_document,
                key_id=key_id,
                key_type=key_type,
                public_key_pem=public_key_pem,
                purposes=["authentication", "assertionMethod"]
            )
            
            # Add service endpoints if provided
            if service_endpoints:
                for endpoint in service_endpoints:
                    DIDServiceEndpoint.objects.create(
                        did_document=did_document,
                        service_id=endpoint.get("id"),
                        service_type=endpoint.get("type"),
                        endpoint_url=endpoint.get("url")
                    )
                
                # Update document with service endpoints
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
    def add_public_key(
        did_document: DIDDocument,
        public_key_pem: str,
        key_id: str,
        key_type: str = "Ed25519VerificationKey2020",
        purposes: list = None
    ) -> DIDKey:
        """
        Add a public key to a DID document.
        
        Args:
            did_document: DIDDocument instance
            public_key_pem: Public key in PEM format
            key_id: Key ID
            key_type: Key type
            purposes: List of key purposes
            
        Returns:
            DIDKey: Created key record
            
        Preconditions:
            - did_document exists
            - public_key_pem is valid
            - key_id is unique within document
            
        Postconditions:
            - DIDKey is created
            - Document is updated
        """
        try:
            if not purposes:
                purposes = ["authentication", "assertionMethod"]
            
            # Create DID key
            did_key = DIDKey.objects.create(
                did_document=did_document,
                key_id=key_id,
                key_type=key_type,
                public_key_pem=public_key_pem,
                purposes=purposes
            )
            
            # Update document
            document_json = did_document.document_json
            document_json["publicKey"].append({
                "id": key_id,
                "type": key_type,
                "controller": did_document.did.did_string,
                "publicKeyPem": public_key_pem
            })
            document_json["updated"] = datetime.utcnow().isoformat() + "Z"
            did_document.document_json = document_json
            did_document.save()
            
            logger.info(f"Added public key {key_id} to {did_document.did.did_string}")
            return did_key
            
        except Exception as e:
            logger.error(f"Failed to add public key: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def rotate_key(
        did: DID,
        old_key_id: str,
        new_public_key_pem: str,
        reason: str = None
    ) -> Tuple[DIDKey, DIDKey]:
        """
        Rotate a key in a DID document.
        
        Args:
            did: DID instance
            old_key_id: Old key ID to revoke
            new_public_key_pem: New public key
            reason: Rotation reason
            
        Returns:
            Tuple[old_key, new_key]
            
        Preconditions:
            - did exists
            - did has document
            - old_key_id exists
            
        Postconditions:
            - Old key is marked inactive
            - New key is created
            - Rotation event is recorded
        """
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
        """
        Publish a DID document.
        
        Args:
            did: DID instance
            
        Returns:
            Dict with publication details
            
        Preconditions:
            - did exists
            - did has document
            
        Postconditions:
            - DID is marked as published
            - Publication URL is recorded
        """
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
        """
        Resolve a DID to its document.
        
        Args:
            did_string: DID string to resolve
            timeout: HTTP timeout in seconds
            
        Returns:
            Dict with DID document or None
            
        Preconditions:
            - did_string is valid format
            
        Postconditions:
            - Returns document if found
            - Returns None if not found
        """
        try:
            # Platform issuer organizations (did:web / configured issuer DID)
            org_document = DIDResolutionService._resolve_organization_issuer(did_string)
            if org_document:
                return org_document

            # Registry DID (dids app)
            try:
                did = DID.objects.get(did_string=did_string)
                if did.document and did.document.is_published:
                    return did.document.document_json
            except DID.DoesNotExist:
                pass

            # Wallet-bound holder DIDs (identity app)
            if did_string.startswith("did:key:"):
                document = DIDResolutionService._resolve_identity_did_key(did_string)
                if document:
                    return document
            
            # Try external resolution for did:web
            if did_string.startswith("did:web:"):
                return DIDResolutionService._resolve_did_web(did_string, timeout)
            
            logger.warning(f"Could not resolve DID: {did_string}")
            return None
            
        except Exception as e:
            logger.error(f"Failed to resolve DID: {str(e)}")
            return None
    
    @staticmethod
    def _resolve_organization_issuer(did_string: str) -> Optional[Dict[str, Any]]:
        """Resolve issuer DID documents from organization signing keys."""
        from organizations.models import Organization

        organization = Organization.objects.filter(
            organization_did=did_string,
            is_active=True,
        ).first()
        if not organization or not organization.public_key:
            return None

        verification_id = f"{did_string}#keys-1"
        return {
            "@context": ["https://www.w3.org/ns/did/v1"],
            "id": did_string,
            "verificationMethod": [
                {
                    "id": verification_id,
                    "type": "Ed25519VerificationKey2020",
                    "controller": did_string,
                    "publicKeyPem": organization.public_key,
                }
            ],
            "authentication": [verification_id],
            "assertionMethod": [verification_id],
        }

    @staticmethod
    def _resolve_identity_did_key(did_string: str) -> Optional[Dict[str, Any]]:
        """Resolve wallet-bound holder did:key records from the identity module."""
        from identity.models import DID as WalletDID
        from common.did_key import build_did_key_document, resolve_did_key_locally

        wallet_did = (
            WalletDID.objects.filter(did=did_string)
            .prefetch_related("keys")
            .first()
        )
        if not wallet_did:
            return None

        did_key = wallet_did.keys.first()
        if not did_key or not did_key.public_key:
            return None

        return resolve_did_key_locally(did_string, did_key.public_key) or build_did_key_document(
            did_string,
            did_key.public_key,
        )

    @staticmethod
    def _resolve_did_web(did_string: str, timeout: int = 5) -> Optional[Dict[str, Any]]:
        """
        Resolve a did:web DID.
        
        Args:
            did_string: did:web DID string
            timeout: HTTP timeout
            
        Returns:
            Dict with document or None
        """
        try:
            import requests
            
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
        """
        Extract public key from resolved DID document.
        
        Args:
            did_string: DID string
            key_id: Specific key ID (optional)
            
        Returns:
            Public key in PEM format or None
            
        Preconditions:
            - did_string is valid
            
        Postconditions:
            - Returns key if found
            - Returns None if not found
        """
        try:
            from organizations.models import Organization

            organization = Organization.objects.filter(organization_did=did_string).first()
            if organization and organization.public_key:
                return organization.public_key

            from identity.models import DID as WalletDID

            wallet_did = (
                WalletDID.objects.filter(did=did_string)
                .prefetch_related("keys")
                .first()
            )
            if wallet_did:
                wallet_key = wallet_did.keys.first()
                if wallet_key and wallet_key.public_key:
                    return wallet_key.public_key

            document = DIDResolutionService.resolve_did(did_string)
            if not document:
                return None

            for key in document.get("verificationMethod", document.get("publicKey", [])):
                if key_id and key.get("id") != key_id:
                    continue
                if key.get("publicKeyPem"):
                    return key.get("publicKeyPem")

            for key in document.get("publicKey", []):
                if not key_id or key.get("id") == key_id:
                    return key.get("publicKeyPem")

            return None
            
        except Exception as e:
            logger.error(f"Failed to get public key from DID: {str(e)}")
            return None
