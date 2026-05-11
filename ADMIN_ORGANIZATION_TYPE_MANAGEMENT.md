# Admin Organization Type Management

## Overview

The admin portal includes a complete system for managing organization types that appear in the registration dropdown. Admins can create, edit, activate/deactivate, and delete organization types without needing to access the database.

---

## Features

### ✅ Create Organization Type
- Admin creates new organization type with name and description
- Can be immediately active or inactive
- Automatically available in registration dropdown
- Audit logged

### ✅ Manage Organization Types
- List all organization types with usage count
- Filter by active/inactive status
- Edit name, description, and status
- Bulk activate/deactivate
- Audit trail for all changes

### ✅ Delete Organization Type
- Only if no organizations use it
- Shows error if type is in use (e.g., "Cannot delete. 5 organizations using this type")
- Admin can reassign organizations to different type first

### ✅ View Usage Statistics
- See how many organizations use each type
- Identify most common types
- Track type adoption

### ✅ Full Audit Trail
- Every create/update/delete logged
- Shows admin who made change, what changed, when
- IP address tracked for compliance

---

## Admin Interface Access

### Django Admin Panel
**URL:** `http://localhost:8000/admin/organizations/organizationtype/`

**Features:**
- List view with search by name
- Filter by active/inactive status
- Inline editing
- Bulk actions
- Statistics (organization count)
- Color-coded active/inactive status

**To Access:**
1. Login to Django admin as superuser
2. Navigate to Organizations → Organization Types
3. Create/Edit/Delete as needed

### REST API
**Base URL:** `/admin/organization-types/`

---

## REST API Endpoints

### List Organization Types

```bash
GET /admin/organization-types/
```

**Query Parameters:**
- `is_active=true/false` - Filter by status

**Response:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "University",
    "description": "Educational institutions and universities",
    "is_active": true,
    "org_count": 12,
    "created_at": "2026-01-15T10:00:00Z",
    "updated_at": "2026-05-11T15:30:00Z"
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "Government",
    "description": "Government agencies and departments",
    "is_active": true,
    "org_count": 8,
    "created_at": "2026-01-15T10:00:00Z",
    "updated_at": "2026-05-11T15:30:00Z"
  }
]
```

### Create Organization Type

```bash
POST /admin/organization-types/
```

**Request:**
```json
{
  "name": "Healthcare",
  "description": "Hospitals, clinics, and healthcare providers",
  "is_active": true
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "Healthcare",
  "description": "Hospitals, clinics, and healthcare providers",
  "is_active": true,
  "org_count": 0,
  "created_at": "2026-05-11T16:00:00Z",
  "updated_at": "2026-05-11T16:00:00Z"
}
```

**Error Cases:**
- Missing name: `400 Bad Request - "Organization type name is required"`
- Duplicate name: `400 Bad Request - "Organization type 'Healthcare' already exists"`

### Update Organization Type

```bash
PATCH /admin/organization-types/{id}/
PUT /admin/organization-types/{id}/
```

**Request:**
```json
{
  "name": "Healthcare Providers",
  "description": "Updated description",
  "is_active": true
}
```

**Response:** Same as create (updated object)

**What Gets Logged:**
- Name change
- Status change (active/inactive)
- Description updates
- Admin who made change
- Timestamp
- Changes summary

### Delete Organization Type

```bash
DELETE /admin/organization-types/{id}/
```

**Success Response:**
```json
{
  "message": "Organization type 'Healthcare' deleted successfully"
}
```

**Error - Type In Use:**
```json
{
  "error": "Cannot delete. 5 organizations are using this type.",
  "org_count": 5
}
```

**Note:** If type is in use, admin can:
1. Re-assign organizations to different type
2. Or deactivate the type instead of deleting

---

## Database Integration

### Audit Logging

Every operation is logged in `AdminAuditLog`:

```python
AdminAuditLog.objects.create(
    admin_user=request.user,              # Who made change
    action_type='create_org_type',        # Action: create/update/delete
    description='Created organization type: University',
    related_object_id=str(org_type.id),   # Type ID
    related_object_type='OrganizationType',
    changes={...},                        # What changed (for updates)
    ip_address='192.168.1.1'              # For compliance
)
```

### View Audit Log

```bash
GET /admin/audit-logs/?action_type=create_org_type
```

---

## Registration Integration

### How Types Appear in Registration

**Flow:**
1. Admin creates type "University" in admin panel
2. Type is marked `is_active=True`
3. Frontend calls `GET /organizations/register/types/`
4. Backend returns all active types
5. Dropdown populated with "University" option

**Frontend API Call:**
```typescript
const types = await fetch('/organizations/register/types/')
  .then(r => r.json())
  .then(d => d.data)
```

**Response Format:**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "University",
      "description": "Educational institutions"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "name": "Government",
      "description": "Government agencies"
    }
  ]
}
```

### Deactivating a Type

**Effect:** Type disappears from registration dropdown but data remains in database

**Use Case:** Retiring a type without losing historical data

```bash
PATCH /admin/organization-types/{id}/
Content-Type: application/json

{
  "is_active": false
}
```

### Reactivating a Type

**Effect:** Type reappears in registration dropdown

```bash
PATCH /admin/organization-types/{id}/
Content-Type: application/json

{
  "is_active": true
}
```

---

## Default Organization Types

### Pre-loaded Types (if not auto-created):

1. **University** - Educational institutions
2. **Government** - Government agencies and departments
3. **Healthcare** - Hospitals and healthcare providers
4. **Financial** - Banks and financial institutions
5. **Corporate** - Private companies and corporations
6. **NGO** - Non-profit organizations

**To Add These:**

```python
# Django shell
from organizations.models import OrganizationType

types = [
    ('University', 'Educational institutions'),
    ('Government', 'Government agencies'),
    ('Healthcare', 'Hospitals and healthcare providers'),
    ('Financial', 'Banks and financial institutions'),
    ('Corporate', 'Private companies and corporations'),
    ('NGO', 'Non-profit organizations'),
]

for name, desc in types:
    OrganizationType.objects.get_or_create(name=name, defaults={'description': desc})
```

Or via REST API:
```bash
POST /admin/organization-types/
{
  "name": "University",
  "description": "Educational institutions",
  "is_active": true
}
```

---

## Permissions

### Required Permissions

- Only authenticated admin users can manage org types
- Permission: `IsAuthenticated` + `IsAdmin`

### Permission Check:
```python
permission_classes = [IsAuthenticated, IsAdmin]
```

### Admin User Identification:
```python
user.role == 'admin'  # OR
user.is_staff = True  # AND
user.is_superuser = True
```

---

## Error Handling

### Common Errors

| Error | HTTP Status | Solution |
|-------|------------|----------|
| Missing name | 400 | Provide "name" field |
| Duplicate name | 400 | Use different name |
| Type in use | 400 | Delete organizations using it or reactivate instead |
| Not found | 404 | Check organization type ID |
| Unauthorized | 403 | Login as admin user |
| Invalid JSON | 400 | Check request format |

---

## Workflow Example

### Create New Organization Type

**Step 1: Access Admin Panel**
```
URL: http://localhost:8000/admin/organizations/organizationtype/
Login: admin user credentials
```

**Step 2: Click "Add Organization Type"**
```
Form fields:
- Name: "Technology"
- Description: "Tech companies and software providers"
- Active: ✓ (checked)
```

**Step 3: Save**
- Click "Save" button
- Type created successfully
- Redirect to list view

**Step 4: Verify in Registration**
- Open registration page
- Go to Organization Details step
- Open dropdown
- "Technology" now appears as option

### Edit Organization Type

**Step 1: Click Type Name**
```
From list view, click "Technology"
```

**Step 2: Update Fields**
```
Description: "Tech companies, software providers, and IT services"
```

**Step 3: Save**
- Changes logged automatically
- Shows "10 organizations using this type"

### Deactivate Organization Type

**Step 1: Edit Type**
```
Open edit page for organization type
```

**Step 2: Uncheck Active**
```
Active: ☐ (unchecked)
```

**Step 3: Save**
- Type disappears from registration dropdown
- Existing organizations retain their type assignment
- Can be reactivated later

### Delete Organization Type

**Step 1: Verify Not In Use**
```
View shows "0 organizations using this type"
```

**Step 2: Click Delete**
```
Form shows confirmation dialog
```

**Step 3: Confirm**
- Type permanently deleted
- Action logged in audit trail
- Can restore only from backup

---

## Best Practices

### ✅ DO

- ✅ Use descriptive names ("University" not "Univ" or "EDU")
- ✅ Provide clear descriptions for admin reference
- ✅ Deactivate types instead of deleting if in doubt
- ✅ Review audit logs monthly
- ✅ Create types before registration goes live
- ✅ Back up database before bulk changes

### ❌ DON'T

- ❌ Delete types that organizations are using (use deactivate instead)
- ❌ Create duplicate types with slightly different names
- ❌ Leave types inactive without documented reason
- ❌ Change names after organizations have registered
- ❌ Allow non-admin users to manage types

---

## Monitoring & Maintenance

### View Organization Type Statistics

```bash
GET /admin/organization-types/?is_active=true
```

Check the `org_count` field to see usage.

### Identify Unused Types

```bash
GET /admin/organization-types/?is_active=true
```

If `org_count` = 0, consider deactivating or deleting.

### View Change History

```bash
GET /admin/audit-logs/?action_type=update_org_type&object_type=OrganizationType
```

### Monitor Admin Actions

```bash
GET /admin/audit-logs/?action_type=create_org_type
GET /admin/audit-logs/?action_type=delete_org_type
```

---

## Troubleshooting

### Types Not Appearing in Registration

**Check:**
1. Is the type marked `is_active=true`?
2. Did admin save changes?
3. Does frontend cache need refresh?

**Solution:**
```bash
# Verify in database
GET /admin/organization-types/?is_active=true

# Clear frontend cache
# Reload registration page
```

### Can't Delete Type

**Error:** "Cannot delete. X organizations are using this type."

**Solution:**
- Identify organizations using this type
- Either deactivate the type
- Or reassign organizations to different type

**Commands:**
```bash
# View organizations using this type
GET /admin/organizations/?type_id={id}

# Deactivate instead of delete
PATCH /admin/organization-types/{id}/
{ "is_active": false }
```

### Audit Log Not Recording

**Check:** Admin user has proper permissions

```python
user.is_staff = True
user.is_superuser = True
user.role = 'admin'
```

---

## API Authentication

### Header Required:
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

### Example with cURL:

```bash
curl -X GET http://localhost:8000/admin/organization-types/ \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..." \
  -H "Content-Type: application/json"
```

### Example with Python:

```python
import requests

headers = {
    'Authorization': f'Bearer {access_token}',
    'Content-Type': 'application/json'
}

response = requests.get(
    'http://localhost:8000/admin/organization-types/',
    headers=headers
)

types = response.json()['data']
```

---

## Summary

| Feature | Status |
|---------|--------|
| Django Admin Interface | ✅ Complete |
| REST API CRUD | ✅ Complete |
| Usage Statistics | ✅ Complete |
| Audit Logging | ✅ Complete |
| Registration Integration | ✅ Complete |
| Permissions Check | ✅ Complete |
| Error Handling | ✅ Complete |
| Bulk Operations | ⏳ Future |

---

**Last Updated:** May 11, 2026  
**Status:** Production Ready
