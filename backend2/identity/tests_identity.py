import uuid
from unittest.mock import patch
from django.test import TestCase
from django.urls import reverse
from django.conf import settings
from rest_framework.test import APIClient
from rest_framework import status
from django.core.cache import cache
from .models import User, HolderIdentity, RoleRequest
from .services.nid_integration import NationalIDServiceError

class IdentityEndpointsTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email="admin@test.com", password="password123", username="admin"
        )
        self.admin.role = 'admin'
        self.admin.save()
        
    def test_holder_registration_and_login(self):
        # 1. Register Holder
        reg_url = reverse('register-holder')
        data = {
            "email": "holder@test.com",
            "password": "password123",
            "username": "holder1",
            "fayda_sub": "sub_123",
            "full_name": "Abebe Kebede",
            "dob": "1990-01-01",
            "gender": "male"
        }
        response = self.client.post(reg_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="holder@test.com").exists())
        self.assertTrue(HolderIdentity.objects.filter(fayda_sub="sub_123").exists())

        # 2. Login
        login_url = reverse('login')
        response = self.client.post(login_url, {"email": "holder@test.com", "password": "password123"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data['tokens'])
        token = response.data['tokens']['access']

        # 3. Profile Access
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        profile_url = reverse('user-profile')
        response = self.client.get(profile_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['identity']['full_name'], "Abebe Kebede")

    def test_issuer_request_and_admin_approval(self):
        # 1. Register Base User
        reg_url = reverse('register-user')
        data = {"email": "issuer@test.com", "password": "password123", "username": "issuer1"}
        response = self.client.post(reg_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # 2. Login to get token
        login_url = reverse('login')
        resp = self.client.post(login_url, {"email": "issuer@test.com", "password": "password123"}, format='json')
        token = resp.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        # 3. Request Role
        request_url = reverse('role-request-list')
        data = {"requested_role": "issuer", "entity_name": "Test Bank", "entity_metadata": {"tax_id": "123"}}
        response = self.client.post(request_url, data, format='json')
        if response.status_code != 201:
            print(f"DEBUG: Role request failed: {response.data}")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        request_id = response.data['id']

        # 4. Admin Approval
        self.client.force_authenticate(user=self.admin)
        approve_url = reverse('role-request-approve')
        org_id = str(uuid.uuid4())
        response = self.client.post(approve_url, {"request_id": request_id, "organization_id": org_id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        user = User.objects.get(email="issuer@test.com")
        self.assertEqual(user.role, 'issuer')
        self.assertEqual(str(user.organization_id), org_id)

    def test_admin_management_deactivation(self):
        user = User.objects.create_user(email="bad@test.com", password="password123", role='holder')
        self.client.force_authenticate(user=self.admin)
        
        manage_url = reverse('user-admin-detail', kwargs={'pk': user.id})
        response = self.client.patch(manage_url, {"is_active": False}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertFalse(user.is_active)

    def test_password_flows(self):
        user = User.objects.create_user(email="reset@test.com", password="old_password", role='holder')
        
        # Forgot Password
        forgot_url = reverse('forgot-password')
        self.client.post(forgot_url, {"email": "reset@test.com"})
        code = cache.get("password_reset_reset@test.com")
        self.assertIsNotNone(code)

        # Reset Password
        reset_url = reverse('reset-password')
        response = self.client.post(reset_url, {"email": "reset@test.com", "code": code, "new_password": "new_password123"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Change Password (Authenticated)
        login_resp = self.client.post(reverse('login'), {"email": "reset@test.com", "password": "new_password123"}, format='json')
        token = login_resp.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        change_url = reverse('change-password')
        response = self.client.post(change_url, {"old_password": "new_password123", "new_password": "final_password123"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    @patch('identity.views.nid_integration.NationalIDService.check_fin')
    def test_nid_initiate_view_success(self, mock_check_fin):
        mock_check_fin.return_value = {
            "status": "otp_sent",
            "phone": "+251911223344",
            "otp_for_testing": "123456",
        }

        response = self.client.post(reverse('nid-initiate'), {"fin": "587302914653"}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'otp_sent')
        self.assertEqual(response.data['masked_phone'], '*********3344')
        self.assertEqual(response.data['otp_for_testing'], '123456')

    @patch('identity.views.nid_integration.NationalIDService.check_fin')
    def test_nid_initiate_view_returns_404_for_unknown_fin(self, mock_check_fin):
        mock_check_fin.side_effect = NationalIDServiceError(
            "FIN 000000000000 was not found in the NID service",
            status_code=status.HTTP_404_NOT_FOUND,
        )

        response = self.client.post(reverse('nid-initiate'), {"fin": "000000000000"}, format='json')

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], "FIN 000000000000 was not found in the NID service")

    @patch('identity.views.nid_integration.NationalIDService.check_fin')
    def test_nid_initiate_accepts_raw_json_body_with_form_content_type(self, mock_check_fin):
        mock_check_fin.return_value = {
            "status": "otp_sent",
            "phone": "+251944556677",
            "otp_for_testing": "654321",
        }

        response = self.client.generic(
            'POST',
            reverse('nid-initiate'),
            '{"fin":"748291056374"}',
            content_type='application/x-www-form-urlencoded',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['otp_for_testing'], '654321')

    @patch('identity.views.nid_integration.NationalIDService.check_fin')
    def test_nid_initiate_accepts_uppercase_fin_key(self, mock_check_fin):
        mock_check_fin.return_value = {
            "status": "otp_sent",
            "phone": "+251944556677",
            "otp_for_testing": "789012",
        }

        response = self.client.post(reverse('nid-initiate'), {"FIN": "748291056374"}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['otp_for_testing'], '789012')

    @patch('identity.services.identity_service.IdentityService._verify_with_national_id')
    def test_register_holder_rejects_duplicate_national_id(self, mock_verify_with_national_id):
        existing_user = User.objects.create_user(
            email="existing_nid@test.com",
            password="password123",
            username="existing_nid_user",
            role='holder',
            national_id_verified=True,
        )
        HolderIdentity.objects.create(
            user=existing_user,
            fayda_sub="NID_748291056374",
            full_name="Kenean Tadesse Fekadu",
            dob="1992-09-05",
            gender="Male",
            address="Dire Dawa",
            photo="FACE_FETCHED_FROM_NID",
        )
        mock_verify_with_national_id.return_value = {
            "fayda_sub": "NID_748291056374",
            "full_name": "Kenean Tadesse Fekadu",
            "dob": "1992-09-05",
            "gender": "Male",
            "address": "Dire Dawa",
            "fin": "748291056374",
        }

        response = self.client.post(
            reverse('register-holder'),
            {
                "email": "new_nid_user@test.com",
                "password": "password123",
                "username": "new_nid_user",
                "fin": "748291056374",
                "otp": "123456",
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error'], "This National ID is already registered to another account.")
        self.assertFalse(User.objects.filter(email="new_nid_user@test.com").exists())

    def test_national_id_registration_flow(self):
        # 1. Simulate National ID OTP generation for '587302914653'
        import requests
        check_url = f"{settings.NID_SERVICE_URL.rstrip('/')}/check-fin/?fin=587302914653"
        otp_resp = requests.get(check_url).json()
        self.assertEqual(otp_resp['status'], 'otp_sent')
        otp = otp_resp['otp_for_testing']

        # 2. Register in Wallet using that FIN and OTP
        reg_url = reverse('register-holder')
        data = {
            "email": "nid_user@test.com",
            "password": "password123",
            "username": "nid_user",
            "fin": "587302914653",
            "otp": otp
        }
        response = self.client.post(reg_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # 3. Verify profile data was pulled correctly from NID
        user = User.objects.get(email="nid_user@test.com")
        self.assertEqual(user.identity.full_name, "Aman Kebede Hailu")
        self.assertTrue(user.national_id_verified)

