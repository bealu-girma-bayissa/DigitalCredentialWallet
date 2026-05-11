# Notification System - Quick Start Guide

## What Was Implemented

Admin can now send notifications to:
- ✅ All users on the platform
- ✅ All credential holders
- ✅ All issuers
- ✅ All verifiers
- ✅ Specific user (by ID)
- ✅ Specific organization (by ID)

## How to Use

### 1. Access Send Notification Page
- Go to Admin Dashboard
- Click Settings icon (top right)
- Click "Send Notification"

### 2. Select Recipients
Choose one of 6 recipient types:
- All Users
- All Credential Holders
- All Issuers
- All Verifiers
- Specific User (enter user UUID)
- Specific Organization (enter org UUID)

### 3. Write Message
- Enter notification title
- Enter notification message
- See live preview on the right

### 4. Send
- Click "Send Notification"
- System automatically sends to all recipients
- Success message shows recipient count

## Backend API

### Send Notification
```bash
POST /api/admin/user-notifications/
Content-Type: application/json
Authorization: Bearer {token}

{
  "title": "System Maintenance",
  "message": "The platform will be down for maintenance...",
  "recipient_type": "all_users"
}
```

### Get My Notifications
```bash
GET /api/admin/user-notifications/my_notifications/
Authorization: Bearer {token}
```

### Mark as Read
```bash
POST /api/admin/user-notifications/{notification_id}/mark_as_read/
Authorization: Bearer {token}
```

### Get Unread Count
```bash
GET /api/admin/user-notifications/unread_count/
Authorization: Bearer {token}
```

## Database Tables

### user_notifications
- id (UUID)
- admin_user_id (FK to User)
- title (string)
- message (text)
- recipient_type (choice)
- target_user_id (UUID, optional)
- target_organization_id (UUID, optional)
- status (pending/sent/failed)
- recipients_count (int)
- sent_count (int)
- failed_count (int)
- created_at (datetime)
- sent_at (datetime)

### user_notification_recipients
- id (UUID)
- notification_id (FK)
- recipient_user_id (FK to User)
- status (pending/delivered/read/failed)
- delivered_at (datetime)
- read_at (datetime)

## Frontend Components

### SendNotificationPage
Location: `frontend/src/pages/admin/SendNotificationPage.tsx`
- Full UI for sending notifications
- Form validation
- Live preview
- Error handling

### Hooks
Location: `frontend/src/modules/admin/features/notifications/`
- `useSendNotification()` — Send notification
- `useMyNotifications()` — Get user's notifications
- `useUnreadNotificationCount()` — Get unread count
- `useMarkNotificationAsRead()` — Mark as read

## Recipient Type Examples

### All Users
```json
{
  "recipient_type": "all_users"
}
```
Sends to all active users (holders, issuers, verifiers, admins)

### All Holders
```json
{
  "recipient_type": "all_holders"
}
```
Sends to all users with role='holder'

### Specific User
```json
{
  "recipient_type": "specific_user",
  "target_user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```
Sends to one specific user

### Specific Organization
```json
{
  "recipient_type": "specific_organization",
  "target_organization_id": "550e8400-e29b-41d4-a716-446655440001"
}
```
Sends to all members of an organization

## Testing

### 1. Test Audit Logs Fix
```bash
curl -X GET "http://localhost:8000/api/audit-logs/logs/?page=1&page_size=25" \
  -H "Authorization: Bearer {token}"
```
Should return 200 OK (previously returned 404)

### 2. Test Send Notification
```bash
curl -X POST "http://localhost:8000/api/admin/user-notifications/" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Notification",
    "message": "This is a test",
    "recipient_type": "all_users"
  }'
```

### 3. Test Get Notifications
```bash
curl -X GET "http://localhost:8000/api/admin/user-notifications/my_notifications/" \
  -H "Authorization: Bearer {token}"
```

## Deployment Steps

1. **Run Migrations**
   ```bash
   cd backend2
   python manage.py migrate
   ```

2. **Verify Django Check**
   ```bash
   python manage.py check
   ```

3. **Test Endpoints**
   - Test audit logs endpoint
   - Test send notification endpoint
   - Test get notifications endpoint

4. **Frontend Testing**
   - Navigate to `/admin/send-notification`
   - Test all recipient types
   - Test form validation
   - Test sending notification

## Troubleshooting

### 404 on Audit Logs
**Solution**: Ensure `path('api/audit-logs/', include('audit.urls'))` is in `backend2/digital_wallet/urls.py`

### Notification Not Sending
**Check**:
1. Admin user has IsAdmin permission
2. Recipient type is valid
3. Title and message are not empty
4. For specific_user: user exists
5. For specific_organization: organization exists

### Recipients Not Receiving
**Check**:
1. Recipients are active (is_active=True)
2. Recipient type matches user roles
3. Check UserNotificationRecipient table for delivery status

## Performance Notes

- Notifications are created immediately (no queue)
- Recipients are resolved synchronously
- Bulk create used for efficiency
- Indexed queries for fast lookups
- Pagination supported for large lists

## Future Enhancements

1. **Email Notifications** — Send emails to recipients
2. **SMS Notifications** — Send SMS to recipients
3. **Push Notifications** — Send push to mobile app
4. **Scheduled Notifications** — Schedule for later
5. **Notification Templates** — Pre-built message templates
6. **Notification Analytics** — Track open rates, click rates
7. **Notification Preferences** — Users can opt-in/out
8. **Notification History** — Archive old notifications

---

**Last Updated**: May 10, 2026  
**Status**: Ready for Production
