"""
JWT Service for creating and verifying signed credentials and presentations.

Handles JWT creation with Ed25519 signatures and verification.
"""

import json
import logging
from typing import Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
import jwt

from .crypto_utils import SignatureService, SignatureError

logger = logging.getLogger(__name__)


class JWTService:
    """
    Creates and verifies JWTs for credentials and presentations.
    
    Uses Ed25519 signatures for all JWT operations.
    """
    
    ALGORITHM = "EdDSA"
    
    @staticmethod
    def create_credential_jwt(
        payload: Dict[str, Any],
        private_key_pem: str,
        issuer_did: str,
        key_id: str = None,
        expires_in_days: int = 365,
        expires_at: datetime | None = None,
    ) -> str:
        """
        Create a signed credential JWT.
        
        Args:
            payload: Credential claims
            private_key_pem: Issuer's private key in PEM format
            issuer_did: Issuer's DID
            key_id: Optional key identifier
            expires_in_days: Expiry time in days
            
        Returns:
            str: Signed JWT
            
        Raises:
            SignatureError: If signing fails
            
        Preconditions:
            - payload is dict with credential claims
            - private_key_pem is valid Ed25519 private key
            - issuer_did is valid DID string
            - expires_in_days is positive integer
            
        Postconditions:
            - Returns signed JWT string
            - JWT header includes: alg="EdDSA", kid=key_id, typ="JWT"
            - JWT payload includes: credential claims + iss, iat, exp
            - JWT signature is Ed25519 signature
        """
        try:
            now = datetime.utcnow()
            exp = expires_at or (now + timedelta(days=expires_in_days))
            
            # Build JWT payload
            jwt_payload = {
                **payload,
                "iss": issuer_did,
                "iat": int(now.timestamp()),
                "exp": int(exp.timestamp()),
            }
            
            # Build JWT header
            headers = {
                "alg": JWTService.ALGORITHM,
                "typ": "JWT",
            }
            if key_id:
                headers["kid"] = key_id
            
            # Create JWT
            token = jwt.encode(
                jwt_payload,
                private_key_pem,
                algorithm=JWTService.ALGORITHM,
                headers=headers
            )
            
            logger.info(f"Created credential JWT for issuer {issuer_did}")
            return token
            
        except Exception as e:
            logger.error(f"Failed to create credential JWT: {str(e)}")
            raise SignatureError(f"Failed to create credential JWT: {str(e)}")
    
    @staticmethod
    def create_presentation_jwt(
        credentials: list[str],
        holder_did: str,
        private_key_pem: str,
        verifier_did: str,
        nonce: str,
        key_id: str = None,
        expires_in_minutes: int = 5
    ) -> str:
        """
        Create a signed presentation JWT.
        
        Args:
            credentials: List of credential JWTs
            holder_did: Holder's DID
            private_key_pem: Holder's private key in PEM format
            verifier_did: Verifier's DID
            nonce: Unique nonce from verification request
            key_id: Optional key identifier
            expires_in_minutes: Expiry time in minutes
            
        Returns:
            str: Signed presentation JWT
            
        Raises:
            SignatureError: If signing fails
            
        Preconditions:
            - credentials is list of JWT strings
            - holder_did is valid DID string
            - private_key_pem is valid Ed25519 private key
            - verifier_did is valid DID string
            - nonce is unique string
            - expires_in_minutes is positive integer
            
        Postconditions:
            - Returns signed JWT string
            - JWT header includes: alg="EdDSA", kid=key_id, typ="VP"
            - JWT payload includes: credentials, iss, aud, iat, exp, nonce
            - JWT signature is Ed25519 signature
            - Nonce is included for replay prevention
        """
        try:
            now = datetime.utcnow()
            exp = now + timedelta(minutes=expires_in_minutes)
            
            # Build JWT payload
            jwt_payload = {
                "vp": {
                    "type": ["VerifiablePresentation"],
                    "verifiableCredential": credentials,
                },
                "iss": holder_did,
                "aud": verifier_did,
                "iat": int(now.timestamp()),
                "exp": int(exp.timestamp()),
                "nonce": nonce,
            }
            
            # Build JWT header
            headers = {
                "alg": JWTService.ALGORITHM,
                "typ": "VP",
            }
            if key_id:
                headers["kid"] = key_id
            
            # Create JWT
            token = jwt.encode(
                jwt_payload,
                private_key_pem,
                algorithm=JWTService.ALGORITHM,
                headers=headers
            )
            
            logger.info(f"Created presentation JWT for holder {holder_did}")
            return token
            
        except Exception as e:
            logger.error(f"Failed to create presentation JWT: {str(e)}")
            raise SignatureError(f"Failed to create presentation JWT: {str(e)}")
    
    @staticmethod
    def verify_credential_jwt(
        token: str,
        issuer_public_key_pem: str,
        issuer_did: str = None
    ) -> Tuple[bool, Optional[Dict[str, Any]]]:
        """
        Verify a credential JWT.
        
        Args:
            token: JWT string
            issuer_public_key_pem: Issuer's public key in PEM format
            issuer_did: Optional issuer DID for validation
            
        Returns:
            Tuple[bool, dict]: (is_valid, payload) or (False, None)
            
        Preconditions:
            - token is valid JWT string
            - issuer_public_key_pem is valid Ed25519 public key
            - issuer_did is optional DID string
            
        Postconditions:
            - Returns (True, payload) if signature is valid
            - Returns (False, None) if signature is invalid
            - Validates expiry
            - Validates issuer if issuer_did provided
        """
        try:
            # Verify and decode JWT
            payload = jwt.decode(
                token,
                issuer_public_key_pem,
                algorithms=[JWTService.ALGORITHM]
            )
            
            # Validate issuer if provided
            if issuer_did and payload.get("iss") != issuer_did:
                logger.warning(f"Issuer mismatch: expected {issuer_did}, got {payload.get('iss')}")
                return False, None
            
            logger.info(f"Verified credential JWT from issuer {payload.get('iss')}")
            return True, payload
            
        except jwt.ExpiredSignatureError:
            logger.warning("Credential JWT has expired")
            return False, None
        except jwt.InvalidSignatureError:
            logger.warning("Credential JWT signature is invalid")
            return False, None
        except Exception as e:
            logger.error(f"Failed to verify credential JWT: {str(e)}")
            return False, None
    
    @staticmethod
    def verify_presentation_jwt(
        token: str,
        holder_public_key_pem: str,
        holder_did: str = None,
        expected_nonce: str = None
    ) -> Tuple[bool, Optional[Dict[str, Any]]]:
        """
        Verify a presentation JWT.
        
        Args:
            token: JWT string
            holder_public_key_pem: Holder's public key in PEM format
            holder_did: Optional holder DID for validation
            expected_nonce: Optional nonce for replay prevention
            
        Returns:
            Tuple[bool, dict]: (is_valid, payload) or (False, None)
            
        Preconditions:
            - token is valid JWT string
            - holder_public_key_pem is valid Ed25519 public key
            - holder_did is optional DID string
            - expected_nonce is optional nonce string
            
        Postconditions:
            - Returns (True, payload) if signature is valid
            - Returns (False, None) if signature is invalid
            - Validates expiry
            - Validates holder if holder_did provided
            - Validates nonce if expected_nonce provided
        """
        try:
            # Verify and decode JWT
            payload = jwt.decode(
                token,
                holder_public_key_pem,
                algorithms=[JWTService.ALGORITHM]
            )
            
            # Validate holder if provided
            if holder_did and payload.get("iss") != holder_did:
                logger.warning(f"Holder mismatch: expected {holder_did}, got {payload.get('iss')}")
                return False, None
            
            # Validate nonce if provided
            if expected_nonce and payload.get("nonce") != expected_nonce:
                logger.warning(f"Nonce mismatch: expected {expected_nonce}, got {payload.get('nonce')}")
                return False, None
            
            logger.info(f"Verified presentation JWT from holder {payload.get('iss')}")
            return True, payload
            
        except jwt.ExpiredSignatureError:
            logger.warning("Presentation JWT has expired")
            return False, None
        except jwt.InvalidSignatureError:
            logger.warning("Presentation JWT signature is invalid")
            return False, None
        except Exception as e:
            logger.error(f"Failed to verify presentation JWT: {str(e)}")
            return False, None
    
    @staticmethod
    def extract_jwt_payload(token: str, verify: bool = False, public_key_pem: str = None) -> Optional[Dict[str, Any]]:
        """
        Extract payload from a JWT without verification.
        
        Args:
            token: JWT string
            verify: Whether to verify signature
            public_key_pem: Public key for verification (required if verify=True)
            
        Returns:
            dict: JWT payload, or None if extraction fails
            
        Preconditions:
            - token is valid JWT string
            - public_key_pem is required if verify=True
            
        Postconditions:
            - Returns decoded JWT payload
            - If verify=True, verifies signature before returning
            - Returns None if extraction fails
        """
        try:
            if verify:
                if not public_key_pem:
                    raise ValueError("public_key_pem required for verification")
                payload = jwt.decode(
                    token,
                    public_key_pem,
                    algorithms=[JWTService.ALGORITHM]
                )
            else:
                payload = jwt.decode(token, options={"verify_signature": False})
            
            return payload
            
        except Exception as e:
            logger.error(f"Failed to extract JWT payload: {str(e)}")
            return None
    
    @staticmethod
    def get_jwt_header(token: str) -> Optional[Dict[str, Any]]:
        """
        Extract header from a JWT.
        
        Args:
            token: JWT string
            
        Returns:
            dict: JWT header, or None if extraction fails
            
        Preconditions:
            - token is valid JWT string
            
        Postconditions:
            - Returns decoded JWT header
            - Includes: alg, kid, typ
        """
        try:
            header = jwt.get_unverified_header(token)
            return header
        except Exception as e:
            logger.error(f"Failed to extract JWT header: {str(e)}")
            return None
