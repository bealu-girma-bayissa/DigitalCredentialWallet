#!/usr/bin/env python
"""
Create an admin user for the Digital Wallet system.

Usage:
    python create_admin_user.py
"""

import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'digital_wallet.settings')
django.setup()

from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()

email = "yihune@gmail.com"
password = "yihune1234"
full_name = "System Administrator"

print(f"\n{'='*60}")
print(f"Creating admin user: {email}")
print(f"{'='*60}\n")

try:
    with transaction.atomic():
        # Check if user already exists
        if User.objects.filter(email=email).exists():
            print(f"❌ User with email {email} already exists!")
            existing_user = User.objects.get(email=email)
            print(f"   User ID: {existing_user.id}")
            print(f"   Is Active: {existing_user.is_active}")
        else:
            # Create the user
            user = User.objects.create_user(
                email=email,
                password=password,
                is_staff=True,
                is_superuser=True,
                is_active=True,
                role='admin'
            )
            
            # Assign ADMIN role if your system uses roles
            try:
                from identity.models import Role, UserRole
                admin_role = Role.objects.get(name='ADMIN')
                UserRole.objects.create(user=user, role=admin_role)
                print(f"✅ Admin role assigned to user")
            except Exception as role_error:
                print(f"⚠️  Could not assign role: {role_error}")
                print(f"   You may need to assign the ADMIN role manually")
            
            print(f"✅ Admin user created successfully!")
            print(f"   Email: {email}")
            print(f"   Password: {password}")
            print(f"   User ID: {user.id}")
            print(f"   Role: {user.role}")
            print(f"\n🔐 You can now login with these credentials")
            
except Exception as e:
    print(f"❌ Error creating admin user: {e}")
    import traceback
    traceback.print_exc()

print(f"\n{'='*60}\n")
