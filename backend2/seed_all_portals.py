import os
import sys
import django
import uuid
from django.utils import timezone

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'digital_wallet.settings')
django.setup()

from django.contrib.auth import get_user_model
from organizations.models.organization import Organization, OrganizationType, OrganizationMember

User = get_user_model()

def seed():
    print("Starting seeding process...")

    # 1. Create Organization Types
    print("Creating organization types...")
    gov_type, _ = OrganizationType.objects.get_or_create(
        name="Government Agency",
        defaults={"description": "Official government bodies"}
    )
    fin_type, _ = OrganizationType.objects.get_or_create(
        name="Financial Institution",
        defaults={"description": "Banks and credit unions"}
    )

    # 2. Create Admin User
    print("Creating admin user...")
    admin_email = "yihune@gmail.com"
    if not User.objects.filter(email=admin_email).exists():
        admin_user = User.objects.create_superuser(
            email=admin_email,
            password="yihune1234",
            role='admin',
            is_active=True
        )
        print(f"[OK] Created Admin: {admin_email}")
    else:
        admin_user = User.objects.get(email=admin_email)
        admin_user.set_password("yihune1234")
        admin_user.save()
        print(f"[INFO] Admin updated: {admin_email}")

    # 3. Create Issuer
    print("Creating issuer...")
    issuer_email = "issuer@gmail.com"
    if not User.objects.filter(email=issuer_email).exists():
        issuer_user = User.objects.create_user(
            email=issuer_email,
            password="issuer123",
            role='issuer',
            is_active=True
        )
        
        # Create Issuer Org
        issuer_org = Organization.objects.create(
            name="National ID Authority",
            organization_type=gov_type,
            organization_did=f"did:key:{uuid.uuid4().hex[:16]}",
            public_key="dummy_public_key",
            private_key_encrypted="dummy_private_key",
            status='approved',
            registration_role='issuer',
            created_by=admin_user,
            official_email="contact@nid.gov.et"
        )
        
        # Link User to Org
        OrganizationMember.objects.create(
            user=issuer_user,
            organization=issuer_org,
            role_in_org='issuer_staff',
            can_act=True
        )
        
        # Update user with org id
        issuer_user.organization_id = issuer_org.id
        issuer_user.save()
        
        print(f"[OK] Created Issuer: {issuer_email}")
    else:
        issuer_user = User.objects.get(email=issuer_email)
        issuer_user.set_password("issuer123")
        issuer_user.save()
        print(f"[INFO] Issuer updated: {issuer_email}")

    # 4. Create Verifier
    print("Creating verifier...")
    verifier_email = "verifier@gmail.com"
    if not User.objects.filter(email=verifier_email).exists():
        verifier_user = User.objects.create_user(
            email=verifier_email,
            password="verifier123",
            role='verifier',
            is_active=True
        )
        
        # Create Verifier Org
        verifier_org = Organization.objects.create(
            name="Central Bank of Ethiopia",
            organization_type=fin_type,
            organization_did=f"did:key:{uuid.uuid4().hex[:16]}",
            public_key="dummy_public_key",
            private_key_encrypted="dummy_private_key",
            status='approved',
            registration_role='verifier',
            created_by=admin_user,
            official_email="verify@cbe.com.et"
        )
        
        # Link User to Org
        OrganizationMember.objects.create(
            user=verifier_user,
            organization=verifier_org,
            role_in_org='verifier_staff',
            can_act=True
        )
        
        # Update user with org id
        verifier_user.organization_id = verifier_org.id
        verifier_user.save()
        
        print(f"[OK] Created Verifier: {verifier_email}")
    else:
        verifier_user = User.objects.get(email=verifier_email)
        verifier_user.set_password("verifier123")
        verifier_user.save()
        print(f"[INFO] Verifier updated: {verifier_email}")

    # 5. Create Holder
    print("Creating holder...")
    holder_email = "holder@gmail.com"
    if not User.objects.filter(email=holder_email).exists():
        holder_user = User.objects.create_user(
            email=holder_email,
            password="holder123",
            role='holder',
            is_active=True,
            national_id="NID-123456789",
            national_id_verified=True
        )
        print(f"[OK] Created Holder: {holder_email}")
    else:
        holder_user = User.objects.get(email=holder_email)
        holder_user.set_password("holder123")
        holder_user.save()
        print(f"[INFO] Holder updated: {holder_email}")

    print("\nSeeding complete!")
    print("Summary of Credentials:")
    print("------------------------")
    print("Admin:    yihune@gmail.com / yihune1234")
    print("Issuer:   issuer@gmail.com / issuer123")
    print("Verifier: verifier@gmail.com / verifier123")
    print("Holder:   holder@gmail.com / holder123")
    print("------------------------")

if __name__ == "__main__":
    seed()
