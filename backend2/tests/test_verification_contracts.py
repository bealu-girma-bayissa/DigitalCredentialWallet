import uuid

from django.test import SimpleTestCase
from django.urls import reverse


class VerificationRouteContractTests(SimpleTestCase):
    def test_verification_request_qr_route_uses_singular_prefix(self):
        request_id = uuid.uuid4()

        self.assertEqual(
            reverse('verification-request-qr', kwargs={'pk': request_id}),
            f'/api/verification/requests/{request_id}/qr/',
        )

    def test_verification_request_qr_download_route_uses_singular_prefix(self):
        request_id = uuid.uuid4()

        self.assertEqual(
            reverse('verification-request-qr-download', kwargs={'pk': request_id}),
            f'/api/verification/requests/{request_id}/qr/download/',
        )
