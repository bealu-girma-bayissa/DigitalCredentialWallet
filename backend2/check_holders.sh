#!/bin/bash
# Script to check available holder accounts

echo "Activating virtual environment..."
source venv/bin/activate

echo ""
echo "======================================================================"
echo "CHECKING HOLDER ACCOUNTS IN DATABASE"
echo "======================================================================"
echo ""

python3 manage.py shell << 'EOF'
from identity.models import User

holders = User.objects.filter(role='holder')

if holders.count() == 0:
    print("❌ No holder accounts found in database!")
    print("")
    print("To create holder accounts, run:")
    print("  python3 quick_create_holder.py")
    print("  OR")
    print("  python3 seed_all_portals.py")
else:
    print(f"✅ Found {holders.count()} holder account(s):")
    print("")
    print("-" * 70)
    print(f"{'EMAIL':<35} {'NATIONAL ID':<20} {'VERIFIED'}")
    print("-" * 70)
    
    for holder in holders:
        verified = "✓" if holder.national_id_verified else "✗"
        print(f"{holder.email:<35} {holder.national_id or 'N/A':<20} {verified}")
    
    print("-" * 70)
    print("")
    print("📝 DEFAULT PASSWORDS (from seed script):")
    print("   holder@gmail.com        → holder123")
    print("   holder1@gmail.com       → holder123")
    print("   holder2@gmail.com       → holder123")
    print("   test@gmail.com          → test123")
    print("")
    print("🌐 Login at: http://localhost:5173/")
    print("")

EOF

echo "======================================================================"
