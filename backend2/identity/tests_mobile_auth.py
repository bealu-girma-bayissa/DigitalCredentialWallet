"""
Tests for Mobile Holder Authentication (Self-Sovereign Identity)
"""
import base64
import hashlib
from unittest.mock import patch, MagicMock
from django.test import TestCase
from django.urls import reverse
from django.core.cache import cache
from rest_framework.test import APIClient
from rest_framework import status

from .models import User, HolderIdentity, Wallet, DID, DIDKey
from .services.nid_integration import NationalIDServiceError


class MobileHolderAuthTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        cache.clear()
        
        # Simulate mobile-generated key pair
        self.public_key = base64.b64encode(b"mock_public_key_32_bytes_long!!").decode()
        self.private_key = base64.b64encode(b"mock_private_key_32_bytes_long!").decode()
        self.device_id = "test-device-uuid-12345"
        
    def tearDown(self):
        cache.clear()

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_mobile_holder_registration_success(self, mock_verify_nid):
        """Test successful mobile holder registration without email/password"""
        # Mock NID verification
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        # Register mobile holder
        response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        
        # Assertions
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['success'])
        self.assertIn('did', response.data)
        self.assertIn('tokens', response.data)
        self.assertEqual(response.data['user']['name'], 'Aman Kebede Hailu')
        self.assertTrue(response.data['user']['national_id_verified'])
        
        # Verify user created without password
        user = User.objects.get(identity__fayda_sub='NID_587302914653')
        self.assertFalse(user.has_usable_password())
        self.assertEqual(user.role, 'holder')
        self.assertTrue(user.national_id_verified)
        
        # Verify wallet and DID created
        wallet = Wallet.objects.get(user=user)
        self.assertEqual(wallet.device_id, self.device_id)
        
        did = DID.objects.get(wallet=wallet)
        self.assertTrue(did.is_primary)
        
        # Verify public key stored, no private key
        did_key = DIDKey.objects.get(did=did)
        self.assertEqual(did_key.public_key, self.public_key)
        self.assertEqual(did_key.private_key_encrypted, "")

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_mobile_registration_duplicate_nid_rejected(self, mock_verify_nid):
        """Test that duplicate National ID registration is rejected"""
        # Create existing user
        existing_user = User.objects.create(
            email="existing@mobile.local",
            username="existing_user",
            role='holder',
            national_id_verified=True
        )
        existing_user.set_unusable_password()
        existing_user.save()
        
        HolderIdentity.objects.create(
            user=existing_user,
            fayda_sub='NID_587302914653',
            full_name='Existing User',
            dob='1990-01-01',
            gender='Male'
        )
        
        # Mock NID verification returns same FIN
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        # Attempt to register with same NID
        response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': 'different-device',
                'public_key': self.public_key
            },
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('already registered', response.data['error'].lower())

    @patch('identity.services.holder_service.NationalIDService.get_profile')
    @patch('identity.services.holder_service.NationalIDService.check_fin')
    def test_request_otp_refreshes_existing_placeholder_identity(self, mock_check_fin, mock_get_profile):
        """Test that request_otp refreshes placeholder holder data from NID profile."""
        user = User.objects.create(
            email='placeholder@mobile.local',
            username='placeholder_user',
            national_id='587302914653',
            phone_number='+251911223344',
            role='holder',
            national_id_verified=False,
            is_active=True,
        )
        user.set_unusable_password()
        user.save()

        HolderIdentity.objects.create(
            user=user,
            fayda_sub='NID_587302914653',
            full_name='Pending',
            dob='1990-01-01',
            gender='Unknown',
            address='Pending',
            photo=''
        )

        mock_check_fin.return_value = {
            'status': 'otp_sent',
            'phone': '+251911223344',
            'fin': '587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
        }
        mock_get_profile.return_value = {
            'fin': '587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'phone': '+251911223344',
            'photo': 'photo-data',
        }

        response = self.client.post(
            reverse('holder-request-otp'),
            {'national_id': '587302914653'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.identity.full_name, 'Aman Kebede Hailu')
        self.assertEqual(user.identity.gender, 'Male')
        self.assertEqual(user.identity.address, 'Addis Ababa')

    def test_mobile_registration_missing_fields(self):
        """Test that registration fails with missing required fields"""
        # Missing OTP
        response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Missing public_key
        response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_did_auth_challenge_request(self, mock_verify_nid):
        """Test requesting authentication challenge"""
        # Setup: Create a mobile holder
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        reg_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        did = reg_response.data['did']
        
        # Request challenge
        response = self.client.post(
            reverse('did-auth-challenge'),
            {'did': did},
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('challenge', response.data)
        self.assertEqual(response.data['expires_in'], 300)
        
        # Verify challenge stored in cache
        cached_challenge = cache.get(f"did_challenge_{did}")
        self.assertIsNotNone(cached_challenge)
        self.assertEqual(cached_challenge, response.data['challenge'])

    def test_did_auth_challenge_invalid_did(self):
        """Test challenge request with non-existent DID"""
        response = self.client.post(
            reverse('did-auth-challenge'),
            {'did': 'did:key:nonexistent'},
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn('error', response.data)

    @patch('identity.services.identity_service.IdentityService._verify_signature')
    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_did_auth_verify_success(self, mock_verify_nid, mock_verify_sig):
        """Test successful DID authentication with signature verification"""
        # Setup: Create mobile holder
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        reg_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        did = reg_response.data['did']
        
        # Request challenge
        challenge_response = self.client.post(
            reverse('did-auth-challenge'),
            {'did': did},
            format='json'
        )
        challenge = challenge_response.data['challenge']
        
        # Mock signature verification
        mock_verify_sig.return_value = True
        
        # Simulate signing (in real app, mobile signs with private key)
        signature = base64.b64encode(
            hashlib.sha256(f"{challenge}{self.private_key}".encode()).digest()
        ).decode()
        
        # Verify signature
        response = self.client.post(
            reverse('did-auth-verify'),
            {
                'did': did,
                'challenge': challenge,
                'signature': signature
            },
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertIn('tokens', response.data)
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])
        self.assertEqual(response.data['user']['name'], 'Aman Kebede Hailu')
        
        # Verify challenge was deleted from cache
        cached_challenge = cache.get(f"did_challenge_{did}")
        self.assertIsNone(cached_challenge)

    @patch('identity.services.identity_service.IdentityService._verify_signature')
    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_did_auth_verify_invalid_signature(self, mock_verify_nid, mock_verify_sig):
        """Test DID authentication with invalid signature"""
        # Setup
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        reg_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        did = reg_response.data['did']
        
        challenge_response = self.client.post(
            reverse('did-auth-challenge'),
            {'did': did},
            format='json'
        )
        challenge = challenge_response.data['challenge']
        
        # Mock invalid signature
        mock_verify_sig.return_value = False
        
        # Verify with invalid signature
        response = self.client.post(
            reverse('did-auth-verify'),
            {
                'did': did,
                'challenge': challenge,
                'signature': 'invalid_signature'
            },
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_did_auth_verify_expired_challenge(self, mock_verify_nid):
        """Test authentication with expired challenge"""
        # Setup
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        reg_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        did = reg_response.data['did']
        
        # Manually clear cache to simulate expiration
        cache.delete(f"did_challenge_{did}")
        
        # Try to verify with non-existent challenge
        response = self.client.post(
            reverse('did-auth-verify'),
            {
                'did': did,
                'challenge': 'expired_challenge',
                'signature': 'some_signature'
            },
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('expired', response.data['error'].lower())

    @patch('identity.services.identity_service.IdentityService._verify_signature')
    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_mobile_holder_can_access_protected_resources(self, mock_verify_nid, mock_verify_sig):
        """Test that mobile holder can access protected API resources after authentication"""
        # Register
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Aman Kebede Hailu',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        reg_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        
        # Use access token to access protected resource
        access_token = reg_response.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        # Access user profile
        response = self.client.get(reverse('user-profile'))
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['role'], 'holder')
        self.assertEqual(response.data['national_id'], '587302914653')
        self.assertTrue(response.data['national_id_verified'])

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_mobile_and_traditional_auth_coexist(self, mock_verify_nid):
        """Test that mobile auth and traditional email/password auth can coexist"""
        # Create traditional holder
        traditional_user = User.objects.create_user(
            email='traditional@test.com',
            password='password123',
            username='traditional_user',
            role='holder',
            national_id_verified=True
        )
        HolderIdentity.objects.create(
            user=traditional_user,
            fayda_sub='NID_111111111111',
            full_name='Traditional User',
            dob='1990-01-01',
            gender='Male'
        )
        
        # Create mobile holder
        mock_verify_nid.return_value = {
            'fayda_sub': 'NID_587302914653',
            'full_name': 'Mobile User',
            'dob': '1985-03-15',
            'gender': 'Male',
            'address': 'Addis Ababa',
            'fin': '587302914653'
        }
        
        mobile_response = self.client.post(
            reverse('mobile-register-holder'),
            {
                'fin': '587302914653',
                'otp': '123456',
                'device_id': self.device_id,
                'public_key': self.public_key
            },
            format='json'
        )
        
        # Both should exist
        self.assertEqual(User.objects.filter(role='holder').count(), 2)
        
        # Traditional login should work
        login_response = self.client.post(
            reverse('login'),
            {
                'email': 'traditional@test.com',
                'password': 'password123'
            },
            format='json'
        )
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        
        # Mobile auth should work
        self.assertTrue(mobile_response.data['success'])
