import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from identity.models import User, Wallet, DID
from credentials.models import Credential, CredentialType
from organizations.models import Organization, OrganizationMember
import uuid
import json

@pytest.mark.django_db
class TestQRVerificationFlow:
    """
    Final end-to-end test for the QR/Link verification flow.
    Covers:
    1. Holder generating a presentation (QR link).
    2. Anonymous verifier following the link to see verification results.
    """

    @pytest.fixture
    def setup_data(self):
        # 1. Setup Organization (Issuer)
        org = Organization.objects.create(name="Test Issuer", slug="test-issuer")
        
        # 2. Setup Holder
        holder_user = User.objects.create_user(username="holder", password="password", role="holder")
        wallet = Wallet.objects.create(user=holder_user, name="Main Wallet")
        holder_did = DID.objects.create(wallet=wallet, did=f"did:key:{uuid.uuid4().hex[:10]}", is_active=True)
        
        # 3. Setup Credential Type
        cred_type = CredentialType.objects.create(name="NationalID", schema_data={})
        
        # 4. Create a signed credential for the holder
        # Note: We simulate a signed JWT with national_id in holder_info
        jwt_payload = {
            "sub": holder_did.did,
            "holder_info": {
                "national_id": "1234567890"
            },
            "vc": {
                "type": ["VerifiableCredential", "NationalID"],
                "credentialSubject": {
                    "id": holder_did.did
                }
            }
        }
        
        credential = Credential.objects.create(
            holder_did=holder_did.did,
            organization=org,
            credential_type=cred_type,
            status="active",
            signed_jwt=f"header.{json.dumps(jwt_payload)}.signature",
            credential_data={"full_name": "Test User"} # Flat data
        )
        
        return {
            "holder": holder_user,
            "credential": credential,
            "org": org
        }

    def test_end_to_end_qr_verification(self, setup_data):
        client = APIClient()
        holder = setup_data["holder"]
        credential = setup_data["credential"]
        
        # --- Step 1: Holder generates QR/Link ---
        client.force_authenticate(user=holder)
        generate_url = reverse('holder-presentation-generate')
        payload = {
            "credential_ids": [str(credential.id)],
            "disclosed_claims": ["national_id", "full_name"]
        }
        
        response = client.post(generate_url, payload, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        
        data = response.data
        assert "share_link" in data
        assert "qr_data_url" in data
        presentation_id = data["id"]
        
        # --- Step 2: Anonymous Verifier follows the link ---
        client.logout()
        verify_url = reverse('verify-presentation', kwargs={'presentation_id': presentation_id})
        
        # This triggers VerifiedPresentationView -> VerificationService.verify_presentation
        response = client.get(verify_url)
        assert response.status_code == status.HTTP_200_OK
        
        result_data = response.data
        assert result_data["status"] == "verified"
        
        # Verify that national_id was successfully extracted from the JWT via _extract_claim_map
        # (The logic we just fixed in PresentationService and VerificationService)
        verified_claims = result_data.get("verified_claims", {})
        assert "national_id" in verified_claims
        assert verified_claims["national_id"] == "1234567890"
        assert verified_claims["full_name"] == "Test User"
        
        # Check credential disclosures
        disclosures = result_data.get("credential_disclosures", [])
        assert len(disclosures) == 1
        assert disclosures[0]["credential_type"] == "NationalID"

