"""
DID Infrastructure & Resolution Service.

Implements DID generation, document creation, publication, and resolution.
Supports did:web and did:ion methods with caching.
"""

import json
import logging
import uuid
from typing import Dict, Any, Optional, List, Tuple
from datetime import datetime, timedelta
from urllib.parse import urljoin

import requests
from django.conf import settings
from django.core.cache import cache
from django.db import transaction

from .crypto_utils import KeyGenerationService, SignatureService, SignatureError

logger = logging.getLogger(__name__)


class DIDError(Exception):
    """Base exception for DID operations."""
    pass


class DIDGenerationError(DIDError):
    """Raised when DID generation fails."""
    pass


class DIDResolutionError(DIDError):
    """Raised when DID resolution fails."""
    pass


class DIDPublicationError(DIDError):
    """Raised when DID publication fails."""
    pass


class DIDGenerationService:
    """Generates DIDs for issuers and holders."""
    
    @staticmethod
    def generate_issuer_did(
        organization_id: str,
        method: str = "web",
        domain: str = None,
        key_algorithm: str = "Ed25519"
    ) -> Tuple[str, Dict[str, Any]]:
        """
        Generate a DID for an issuer organization.
        
        Args:
            organization_id: Organization UUID
            method: DID method (web or ion)
            domain: Domain for did:web method
            key_algorithm: Key algorithm (Ed25519, secp256k1, RSA)
            
        Returns:
            Tuple[str, dict]: (did, metadata)
        """
        try:
            if method == "web":
                if not domain:
                    raise ValueError("Domain required for did:web method")
                did = f"did:web:{domain}:issuer:{organization_id}"
            elif method == "ion":
                did = f"did:ion:issuer:{organization_id}"
            else:
                raise ValueError(f"Unsupported DID method: {method}")
            
            # Generate keypair
            keypair = KeyGenerationService.generate_issuer_keypair()
            
            metadata = {
                "method": method,
                "domain": domain,
                "key_algorithm": key_algorithm,
                "public_key": keypair.public_key_pem,
                "created_at": datetime.utcnow().isoformat(),
            }
            
            logger.info(f"Generated issuer DID: {did}")
            return did, metadata
            
        except Exception as e:
            logger.error(f"Failed to generate issuer DID: {str(e)}")
            raise DIDGenerationError(f"Failed to generate issuer DID: {str(e)}")
    
    @staticmethod
    def generate_holder_did(
        wallet_id: str,
        method: str = "key",
        key_algorithm: str = "Ed25519"
    ) -> Tuple[str, Dict[str, Any]]:
        """
        Generate a DID for a holder wallet.
        
        Args:
            wallet_id: Wallet UUID
            method: DID method (key or web)
            key_algorithm: Key algorithm
            
        Returns:
            Tuple[str, dict]: (did, metadata)
        """
        try:
            if method == "key":
                did = f"did:key:holder:{wallet_id}"
            elif method == "web":
                did = f"did:web:holder:{wallet_id}"
            else:
                raise ValueError(f"Unsupported DID method: {method}")
            
            # Generate keypair
            keypair = KeyGenerationService.generate_holder_keypair()
            
            metadata = {
                "method": method,
                "key_algorithm": key_algorithm,
                "public_key": keypair.public_key_pem,
                "created_at": datetime.utcnow().isoformat(),
            }
            
            logger.info(f"Generated holder DID: {did}")
            return did, metadata
            
        except Exception as e:
            logger.error(f"Failed to generate holder DID: {str(e)}")
            raise DIDGenerationError(f"Failed to generate holder DID: {str(e)}")


class DIDDocumentService:
    """Manages DID document creation and updates."""
    
    @staticmethod
    def create_did_document(
        did: str,
        public_key_pem: str,
        key_id: str = None,
        service_endpoints: List[Dict[str, Any]] = None,
        context: List[str] = None
    ) -> Dict[str, Any]:
        """
        Create a DID document in JSON-LD format.
        
        Args:
            did: DID string
            public_key_pem: Public key in PEM format
            key_id: Optional key identifier
            service_endpoints: Optional list of service endpoints
            context: Optional JSON-LD context URIs
            
        Returns:
            dict: DID document
        """
        try:
            if not key_id:
                key_id = f"{did}#key-1"
            
            if not context:
                context = [
                    "https://www.w3.org/ns/did/v1",
                    "https://w3id.org/security/suites/ed25519-2020/v1"
                ]
            
            # Convert PEM to multibase format (simplified)
            public_key_multibase = f"z{public_key_pem.replace('-----BEGIN PUBLIC KEY-----', '').replace('-----END PUBLIC KEY-----', '').replace('\n', '')[:43]}"
            
            document = {
                "@context": context,
                "id": did,
                "publicKey": [
                    {
                        "id": key_id,
                        "type": "Ed25519VerificationKey2020",
                        "controller": did,
                        "publicKeyMultibase": public_key_multibase,
                    }
                ],
                "authentication": [key_id],
                "assertionMethod": [key_id],
                "created": datetime.utcnow().isoformat() + "Z",
                "updated": datetime.utcnow().isoformat() + "Z",
            }
            
            if service_endpoints:
                document["service"] = service_endpoints
            
            logger.info(f"Created DID document for {did}")
            return document
            
        except Exception as e:
            logger.error(f"Failed to create DID document: {str(e)}")
            raise DIDError(f"Failed to create DID document: {str(e)}")
    
    @staticmethod
    def add_public_key(
        document: Dict[str, Any],
        public_key_pem: str,
        key_id: str,
        algorithm: str = "Ed25519VerificationKey2020",
        purpose: List[str] = None
    ) -> Dict[str, Any]:
        """
        Add a public key to a DID document.
        
        Args:
            document: DID document
            public_key_pem: Public key in PEM format
            key_id: Key identifier
            algorithm: Key algorithm
            purpose: Key purposes (authentication, assertionMethod, keyAgreement)
            
        Returns:
            dict: Updated DID document
        """
        try:
            public_key_multibase = f"z{public_key_pem.replace('-----BEGIN PUBLIC KEY-----', '').replace('-----END PUBLIC KEY-----', '').replace('\n', '')[:43]}"
            
            key_entry = {
                "id": key_id,
                "type": algorithm,
                "controller": document["id"],
                "publicKeyMultibase": public_key_multibase,
            }
            
            if "publicKey" not in document:
                document["publicKey"] = []
            
            document["publicKey"].append(key_entry)
            
            if purpose:
                for p in purpose:
                    if p not in document:
                        document[p] = []
                    if key_id not in document[p]:
                        document[p].append(key_id)
            
            document["updated"] = datetime.utcnow().isoformat() + "Z"
            
            logger.info(f"Added public key {key_id} to DID document")
            return document
            
        except Exception as e:
            logger.error(f"Failed to add public key: {str(e)}")
            raise DIDError(f"Failed to add public key: {str(e)}")
    
    @staticmethod
    def rotate_key(
        document: Dict[str, Any],
        old_key_id: str,
        new_public_key_pem: str,
        new_key_id: str
    ) -> Dict[str, Any]:
        """
        Rotate a key in a DID document.
        
        Args:
            document: DID document
            old_key_id: Old key identifier
            new_public_key_pem: New public key in PEM format
            new_key_id: New key identifier
            
        Returns:
            dict: Updated DID document
        """
        try:
            # Mark old key as revoked
            for key in document.get("publicKey", []):
                if key["id"] == old_key_id:
                    key["revoked"] = datetime.utcnow().isoformat() + "Z"
            
            # Add new key
            document = DIDDocumentService.add_public_key(
                document,
                new_public_key_pem,
                new_key_id,
                purpose=["authentication", "assertionMethod"]
            )
            
            logger.info(f"Rotated key from {old_key_id} to {new_key_id}")
            return document
            
        except Exception as e:
            logger.error(f"Failed to rotate key: {str(e)}")
            raise DIDError(f"Failed to rotate key: {str(e)}")
    
    @staticmethod
    def add_service_endpoint(
        document: Dict[str, Any],
        service_id: str,
        service_type: str,
        endpoint_url: str
    ) -> Dict[str, Any]:
        """
        Add a service endpoint to a DID document.
        
        Args:
            document: DID document
            service_id: Service identifier
            service_type: Service type
            endpoint_url: Service endpoint URL
            
        Returns:
            dict: Updated DID document
        """
        try:
            if "service" not in document:
                document["service"] = []
            
            service = {
                "id": f"{document['id']}#{service_id}",
                "type": service_type,
                "serviceEndpoint": endpoint_url,
            }
            
            document["service"].append(service)
            document["updated"] = datetime.utcnow().isoformat() + "Z"
            
            logger.info(f"Added service endpoint {service_id} to DID document")
            return document
            
        except Exception as e:
            logger.error(f"Failed to add service endpoint: {str(e)}")
            raise DIDError(f"Failed to add service endpoint: {str(e)}")


class DIDPublicationService:
    """Publishes DID documents to stable endpoints."""
    
    @staticmethod
    def publish_did_document(
        did: str,
        document: Dict[str, Any],
        publication_url: str
    ) -> Dict[str, Any]:
        """
        Publish a DID document to a stable URL.
        
        Args:
            did: DID string
            document: DID document
            publication_url: URL where document will be published
            
        Returns:
            dict: Publication metadata
        """
        try:
            # In production, this would POST to the publication endpoint
            # For now, we store in cache
            cache_key = f"did:{did}"
            cache.set(cache_key, document, timeout=86400)  # 24 hours
            
            metadata = {
                "did": did,
                "publication_url": publication_url,
                "published_at": datetime.utcnow().isoformat(),
                "version": "1.0.0",
            }
            
            logger.info(f"Published DID document: {did}")
            return metadata
            
        except Exception as e:
            logger.error(f"Failed to publish DID document: {str(e)}")
            raise DIDPublicationError(f"Failed to publish DID document: {str(e)}")
    
    @staticmethod
    def get_publication_url(did: str, domain: str = None) -> str:
        """
        Get the publication URL for a DID.
        
        Args:
            did: DID string
            domain: Domain for did:web method
            
        Returns:
            str: Publication URL
        """
        try:
            if did.startswith("did:web:"):
                if not domain:
                    domain = settings.ALLOWED_HOSTS[0] if settings.ALLOWED_HOSTS else "localhost"
                parts = did.replace("did:web:", "").split(":")
                path = "/".join(parts)
                return f"https://{domain}/.well-known/did.json?path={path}"
            elif did.startswith("did:ion:"):
                return f"https://ion.microsoft.com/identifiers/{did}"
            else:
                raise ValueError(f"Unsupported DID method in {did}")
                
        except Exception as e:
            logger.error(f"Failed to get publication URL: {str(e)}")
            raise DIDError(f"Failed to get publication URL: {str(e)}")


class DIDResolutionService:
    """Resolves DIDs to their documents with caching."""
    
    CACHE_TTL = 3600  # 1 hour
    
    @staticmethod
    def resolve_did(
        did: str,
        use_cache: bool = True,
        cache_ttl: int = None
    ) -> Optional[Dict[str, Any]]:
        """
        Resolve a DID to its document.
        
        Args:
            did: DID string
            use_cache: Whether to use cache
            cache_ttl: Cache TTL in seconds
            
        Returns:
            dict: DID document or None
        """
        try:
            if cache_ttl is None:
                cache_ttl = DIDResolutionService.CACHE_TTL
            
            # Check cache first
            if use_cache:
                cache_key = f"did:{did}"
                cached_doc = cache.get(cache_key)
                if cached_doc:
                    logger.debug(f"Resolved DID from cache: {did}")
                    return cached_doc
            
            # Try local resolution first
            document = DIDResolutionService.resolve_did_local(did)
            if document:
                if use_cache:
                    cache.set(f"did:{did}", document, timeout=cache_ttl)
                return document
            
            # Try external resolution
            document = DIDResolutionService.resolve_did_external(did)
            if document:
                if use_cache:
                    cache.set(f"did:{did}", document, timeout=cache_ttl)
                return document
            
            logger.warning(f"Failed to resolve DID: {did}")
            return None
            
        except Exception as e:
            logger.error(f"Failed to resolve DID {did}: {str(e)}")
            return None
    
    @staticmethod
    def resolve_did_local(did: str) -> Optional[Dict[str, Any]]:
        """
        Resolve a DID from local database.
        
        Args:
            did: DID string
            
        Returns:
            dict: DID document or None
        """
        try:
            # In production, this would query the DID model
            # For now, return None
            return None
            
        except Exception as e:
            logger.error(f"Failed to resolve DID locally: {str(e)}")
            return None
    
    @staticmethod
    def resolve_did_external(
        did: str,
        timeout: int = 5
    ) -> Optional[Dict[str, Any]]:
        """
        Resolve a DID from external HTTP endpoint.
        
        Args:
            did: DID string
            timeout: Request timeout in seconds
            
        Returns:
            dict: DID document or None
        """
        try:
            if did.startswith("did:web:"):
                # Construct URL for did:web
                parts = did.replace("did:web:", "").split(":")
                domain = parts[0]
                path = "/".join(parts[1:]) if len(parts) > 1 else ""
                
                if path:
                    url = f"https://{domain}/.well-known/did.json?path={path}"
                else:
                    url = f"https://{domain}/.well-known/did.json"
                
                response = requests.get(url, timeout=timeout, verify=True)
                response.raise_for_status()
                
                document = response.json()
                logger.info(f"Resolved DID externally: {did}")
                return document
                
            elif did.startswith("did:ion:"):
                # Resolve from ION network
                url = f"https://ion.microsoft.com/identifiers/{did}"
                response = requests.get(url, timeout=timeout, verify=True)
                response.raise_for_status()
                
                document = response.json()
                logger.info(f"Resolved DID externally: {did}")
                return document
            
            return None
            
        except requests.Timeout:
            logger.warning(f"Timeout resolving DID externally: {did}")
            return None
        except requests.RequestException as e:
            logger.warning(f"Failed to resolve DID externally: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Failed to resolve DID externally: {str(e)}")
            return None
    
    @staticmethod
    def get_public_key_from_did(
        did: str,
        key_id: str = None
    ) -> Optional[str]:
        """
        Extract public key from resolved DID document.
        
        Args:
            did: DID string
            key_id: Optional specific key identifier
            
        Returns:
            str: Public key in PEM format or None
        """
        try:
            document = DIDResolutionService.resolve_did(did)
            if not document:
                return None
            
            # Find the key
            for key in document.get("publicKey", []):
                if key_id and key["id"] != key_id:
                    continue
                
                # Skip revoked keys
                if key.get("revoked"):
                    continue
                
                # Convert multibase to PEM (simplified)
                multibase = key.get("publicKeyMultibase", "")
                if multibase.startswith("z"):
                    # Reconstruct PEM from multibase
                    pem_content = multibase[1:]
                    public_key_pem = f"-----BEGIN PUBLIC KEY-----\n{pem_content}\n-----END PUBLIC KEY-----"
                    return public_key_pem
            
            logger.warning(f"No public key found in DID: {did}")
            return None
            
        except Exception as e:
            logger.error(f"Failed to get public key from DID: {str(e)}")
            return None
    
    @staticmethod
    def invalidate_cache(did: str) -> None:
        """
        Invalidate cached DID document.
        
        Args:
            did: DID string
        """
        try:
            cache_key = f"did:{did}"
            cache.delete(cache_key)
            logger.info(f"Invalidated cache for DID: {did}")
        except Exception as e:
            logger.error(f"Failed to invalidate cache: {str(e)}")
    
    @staticmethod
    def get_cache_stats() -> Dict[str, Any]:
        """
        Get cache statistics.
        
        Returns:
            dict: Cache statistics
        """
        try:
            # In production, this would query cache backend
            return {
                "hits": 0,
                "misses": 0,
                "size": 0,
                "ttl_average": 0,
            }
        except Exception as e:
            logger.error(f"Failed to get cache stats: {str(e)}")
            return {}
