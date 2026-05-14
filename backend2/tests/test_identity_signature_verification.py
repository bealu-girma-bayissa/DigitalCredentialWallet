import base64

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ed25519
from django.contrib.auth import get_user_model
from django.test import TestCase

from identity.models import DeviceRegistration, DID, DIDKey, Wallet
from identity.services.device_service import DeviceService
from identity.services.identity_service import IdentityService


User = get_user_model()


class IdentitySignatureVerificationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='holder@example.com', password='testpass')
        self.wallet = Wallet.objects.create(user=self.user, wallet_name='Primary Wallet')

        self.private_key = ed25519.Ed25519PrivateKey.generate()
        self.public_key_bytes = self.private_key.public_key().public_bytes(
            encoding=serialization.Encoding.Raw,
            format=serialization.PublicFormat.Raw,
        )
        self.public_key_base64 = base64.b64encode(self.public_key_bytes).decode('utf-8')

        DeviceRegistration.objects.create(
            user=self.user,
            device_id='device-123',
            device_public_key=self.public_key_base64,
        )

        self.did = DID.objects.create(
            wallet=self.wallet,
            did='did:key:test-holder',
            method=DID.DID_KEY,
            is_primary=True,
        )
        DIDKey.objects.create(
            did=self.did,
            public_key=self.public_key_base64,
            private_key_encrypted='',
            algorithm=DIDKey.ED25519,
            key_id='key-1',
            is_active=True,
        )

    def _sign(self, message: str) -> str:
        signature = self.private_key.sign(message.encode('utf-8'))
        return base64.b64encode(signature).decode('utf-8')

    def test_device_service_rejects_invalid_signature(self):
        service = DeviceService()

        self.assertFalse(
            service._verify_device_signature(self.public_key_base64, 'challenge', 'invalid-signature')
        )

    def test_device_service_accepts_valid_signature(self):
        service = DeviceService()
        signature = self._sign('challenge')

        self.assertTrue(
            service._verify_device_signature(self.public_key_base64, 'challenge', signature)
        )

    def test_identity_service_rejects_invalid_did_signature(self):
        service = IdentityService()
        signature = self._sign('different-message')

        self.assertFalse(service._verify_signature(self.public_key_base64, 'challenge', signature))

    def test_identity_service_verifies_valid_did_signature(self):
        service = IdentityService()
        signature = self._sign('challenge')

        self.assertTrue(service._verify_signature(self.public_key_base64, 'challenge', signature))
