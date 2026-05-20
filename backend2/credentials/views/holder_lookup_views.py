"""
Holder Lookup Views for Issuer Portal

Allows issuer users to look up holder information by National ID
for credential issuance purposes. Only returns basic identity info,
not authentication-sensitive data.
"""

import hashlib
import uuid
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from identity.models import User, HolderIdentity, Wallet, DID, DIDKey
from identity.serializers import HolderIdentitySerializer
from identity.services.nid_integration import NationalIDService
from organizations.models import OrganizationMember
from common.crypto_utils import generate_did, generate_key_pair, encrypt_private_key


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def lookup_holder_by_national_id(request):
    """
    GET /api/credentials/issuer/holder-lookup/?national_id={id}
    
    Look up a holder by their National ID for credential issuance.
    Only accessible by issuer staff/manager users.
    
    Returns basic holder identity information.
    """
    # Verify the user is an issuer
    membership = OrganizationMember.objects.filter(
        user=request.user,
        role_in_org__in=['issuer_staff', 'manager']
    ).exists()
    
    if not membership:
        return Response(
            {"error": "Only issuer users can access this endpoint"},
            status=status.HTTP_403_FORBIDDEN
        )
    
    national_id = request.query_params.get('national_id', '').strip()
    
    if not national_id:
        return Response(
            {"error": "national_id query parameter is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Look up user by national_id
    try:
        user = User.objects.select_related('identity').get(
            national_id=national_id,
            role='holder',
            is_active=True
        )
    except User.DoesNotExist:
        return Response(
            {"error": "Holder not found with this National ID."},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Return basic holder info (no authentication tokens or sensitive data)
    user_data = {
        "id": str(user.id),
        "national_id": user.national_id,
        "phone_number": user.phone_number,
        "email": user.email,
        "role": user.role,
        "national_id_verified": user.national_id_verified,
    }
    
    # Add identity data (HolderIdentity model)
    if hasattr(user, 'identity') and user.identity:
        identity = user.identity
        user_data["identity"] = {
            "fayda_sub": identity.fayda_sub,
            "full_name": identity.full_name,
            "dob": identity.dob if isinstance(identity.dob, str) else (identity.dob.isoformat() if identity.dob else None),
            "gender": identity.gender,
            "address": identity.address,
            "photo": identity.photo,
            "ekyc_timestamp": identity.ekyc_timestamp.isoformat() if hasattr(identity.ekyc_timestamp, 'isoformat') else identity.ekyc_timestamp,
        }
    else:
        user_data["identity"] = {}
        
    # Flat map the keys for maximum compatibility with all frontend versions
    identity_dict = user_data["identity"]
    user_data.update({
        "fin": user.national_id,
        "full_name": identity_dict.get("full_name", ""),
        "dob": identity_dict.get("dob"),
        "gender": identity_dict.get("gender", ""),
        "address": identity_dict.get("address", ""),
        "phone": user.phone_number,
        "photo": identity_dict.get("photo", "FACE_FETCHED_FROM_NID"),
        "nationality": "Ethiopian",  # default
    })
    
    return Response(user_data)