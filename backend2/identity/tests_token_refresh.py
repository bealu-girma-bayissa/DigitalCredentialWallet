from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class TokenRefreshBehaviorTest(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_refresh_token_for_deleted_user_returns_401(self):
        user = User.objects.create_user(
            email="deleted_user@test.com",
            password="password123",
            role="holder",
        )
        refresh = str(RefreshToken.for_user(user))
        user.delete()

        response = self.client.post(
            reverse('auth_token_refresh'),
            {"refresh": refresh},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('No active account found for the given token.', str(response.data.get('detail')))
