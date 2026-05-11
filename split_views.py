import os
import re

base_dir = "/home/yihunebelay/fullPortal/DigitalCredentialWallet/backend2/organizations/views"
orig_file = os.path.join(base_dir, "registration_views.py")
target_dir = os.path.join(base_dir, "registration")

os.makedirs(target_dir, exist_ok=True)

with open(orig_file, "r") as f:
    content = f.read()

# Get the imports (everything before the first class)
first_class_idx = content.find("class ")
imports_part = content[:first_class_idx]

# Split by class
classes = re.split(r'\n(?=class )', content[first_class_idx:])

# Group classes
groups = {
    "landing": ["IssuerLandingView", "VerifierLandingView"],
    "email": ["RequestEmailVerificationView", "VerifyEmailView"],
    "account": ["AccountCreationView", "RegistrationRateThrottle"],
    "organization": ["OrganizationDetailsView", "OrganizationTypesPublicView"],
    "use_case": ["UseCaseDefinitionView"],
    "authorization": ["AuthorizationConfirmationView"],
    "document": ["DocumentUploadView"],
    "submission": ["ApplicationSubmissionView", "RegistrationStatusView"],
}

for filename, class_names in groups.items():
    file_content = imports_part
    for cls in classes:
        for name in class_names:
            if cls.startswith(f"class {name}"):
                file_content += "\n" + cls
                break
                
    with open(os.path.join(target_dir, f"{filename}.py"), "w") as f:
        f.write(file_content)

# Create __init__.py
init_content = ""
for filename, class_names in groups.items():
    init_content += f"from .{filename} import {', '.join([c for c in class_names if c != 'RegistrationRateThrottle'])}\n"

with open(os.path.join(target_dir, "__init__.py"), "w") as f:
    f.write(init_content)

# Update registration_views.py to be a facade
with open(orig_file, "w") as f:
    f.write(init_content)

print("Split completed successfully.")
