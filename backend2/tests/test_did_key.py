"""Tests for W3C did:key generation and resolution."""

from django.test import TestCase

from common.crypto_utils import KeyGenerationService, generate_did
from common.did_key import (
    extract_public_key_pem_from_did_key,
    generate_did_key_from_public_key_pem,
    resolve_did_key_locally,
)


class TestDidKey(TestCase):
    def test_generate_did_key_from_public_key_is_stable(self):
        keypair = KeyGenerationService.generate_ed25519_keypair()
        did_a = generate_did_key_from_public_key_pem(keypair.public_key_pem)
        did_b = generate_did(public_key_pem=keypair.public_key_pem)

        self.assertEqual(did_a, did_b)
        self.assertTrue(did_a.startswith("did:key:z6Mk"))

    def test_round_trip_public_key_extraction(self):
        keypair = KeyGenerationService.generate_ed25519_keypair()
        did = generate_did_key_from_public_key_pem(keypair.public_key_pem)
        extracted = extract_public_key_pem_from_did_key(did)

        self.assertIsNotNone(extracted)
        document = resolve_did_key_locally(did, keypair.public_key_pem)
        self.assertIsNotNone(document)
        self.assertEqual(document["id"], did)
