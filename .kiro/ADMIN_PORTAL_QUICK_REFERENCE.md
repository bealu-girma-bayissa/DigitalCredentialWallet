# Admin Portal — Quick Reference Guide

## Overview

The admin portal provides comprehensive platform management with dashboard, organization management, settings, and analytics.

---

## Pages & Routes

| Route | Page | Purpose |
|-------|------|---------|
| `/admin/dashboard` | AdminDashboardPage | Main dashboard with statistics and management tabs |
| `/admin/organizations` | OrganizationsPage | Organization and issuer management |
| `/admin/settings` | SettingsPage | Admin profile, security, and notification settings |
| `/admin/reports` | ReportsPage | Analytics and reporting |

---

## Dashboard Features

### Header
- **Notification Bell**: Shows pending issuer applications count
- **Settings Menu**: Quick access to settings, reports, and logout

### Tabs
1. **Issuers**: Manage issuer applications (pending, approved, revoked)
2. **Credentials**: View all credentials with search and filtering
3. **Verifications**: View verification logs with results
4. **Users**: Manage users with suspend/reactivate options

### Statistics
- Total Issuers
- Total Users
- Total Credentials
- Total Verifications
- User roles distribution

---

## Organization Management

### Features
- View all organizations
- Organization details panel
- Organization type management
- Quick stats sidebar
- Recent applications list

### Organization Types
- Create new types
- Edit existing types
- Delete types
- Color-coded badges
- Search functionality

---

## Settings Page

### Profile Tab
- Edit first name, last name, email, phone
- View account information
- Save changes

### Security Tab
- Change password
- Enable/disable two-factor authentication
- Configure session timeout
- View active sessions
- IP whitelist configuration

### Notifications Tab
- Email notification preferences
- SMS security alerts
- Push notifications
- Save preferences

---

## Reports Page

### Report Types
1. **Overview**: Platform statistics and health
2. **Issuers**: Issuer metrics and top performers
3. **Credentials**: Credential statistics by type
4. **Verifications**: Verification metrics and success rates
5. **Users**: User distribution by role

### Features
- Date range filtering
- Export to PDF, CSV, Excel, JSON
- Growth trends and percentages
- Platform health metrics

---

## Notification System

### How It Works
1. Notification bell shows pending issuer count
2. Click bell to open notification dropdown
3. View pending applications with details
4. Click notification to navigate to issuers tab

### Notification Types
- New issuer applications
- Credential issuance
- Verification activity
- User activity
- Security alerts

---

## Common Tasks

### Approve an Issuer
1. Go to Dashboard → Issuers tab
2. Find pending application
3. Click "Approve" button
4. Enter approval notes
5. Click "Approve" in dialog

### Reject an Issuer
1. Go to Dashboard → Issuers tab
2. Find pending application
3. Click "Reject" button
4. Enter rejection reason
5. Click "Reject" in dialog

### Suspend a User
1. Go to Dashboard → Users tab
2. Find user to suspend
3. Click "Lock" button
4. Enter suspension reason
5. Click "Suspend" in dialog

### Reactivate a User
1. Go to Dashboard → Users tab
2. Find suspended user
3. Click "Unlock" button
4. User is reactivated

### View Reports
1. Go to Reports page
2. Select report type from tabs
3. Set date range (optional)
4. View analytics
5. Click "Export Report" to download

### Change Password
1. Go to Settings page
2. Click "Security" tab
3. Click "Change Password" button
4. Enter current and new passwords
5. Click "Change Password" in dialog

### Enable Two-Factor Authentication
1. Go to Settings page
2. Click "Security" tab
3. Click "Enable" button for 2FA
4. Follow setup instructions
5. Confirm with authenticator app

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open command palette (if implemented) |
| `Ctrl+/` | Show help (if implemented) |
| `Esc` | Close dialogs and dropdowns |
| `Tab` | Navigate between form fields |
| `Enter` | Submit forms |

---

## Tips & Tricks

1. **Quick Navigation**: Use the settings menu for quick access to all pages
2. **Notifications**: Check the notification bell regularly for pending applications
3. **Filtering**: Use search fields to quickly find credentials, verifications, or users
4. **Date Range**: Set date range in reports for specific time periods
5. **Export**: Export reports for offline analysis or sharing
6. **Settings**: Customize notification preferences to reduce email overload

---

## Troubleshooting

### Notification Bell Not Showing Count
- Refresh the page
- Check if there are pending applications
- Verify notification permissions

### Settings Not Saving
- Check internet connection
- Verify form validation (all required fields filled)
- Try again or contact support

### Reports Not Loading
- Check date range is valid
- Verify internet connection
- Try refreshing the page

### Password Change Failed
- Ensure current password is correct
- Ensure new password meets requirements (8+ characters)
- Ensure passwords match

---

## API Integration

### Endpoints Used

**Dashboard**
- `GET /api/v1/admin/stats/` - Platform statistics
- `GET /api/v1/admin/issuers/pending/` - Pending issuers
- `GET /api/v1/admin/issuers/approved/` - Approved issuers
- `GET /api/v1/admin/issuers/revoked/` - Revoked issuers
- `GET /api/v1/admin/credentials/` - All credentials
- `GET /api/v1/admin/verifications/` - Verification logs
- `GET /api/v1/admin/users/` - All users

**Organizations**
- `GET /api/v1/admin/organizations/` - All organizations
- `POST /api/v1/admin/organizations/types/` - Create org type
- `PUT /api/v1/admin/organizations/types/{id}/` - Update org type
- `DELETE /api/v1/admin/organizations/types/{id}/` - Delete org type

**Settings**
- `PUT /api/v1/admin/profile/` - Update profile
- `POST /api/v1/admin/password/change/` - Change password
- `POST /api/v1/admin/2fa/enable/` - Enable 2FA
- `POST /api/v1/admin/2fa/disable/` - Disable 2FA
- `PUT /api/v1/admin/notifications/` - Update notification preferences

**Reports**
- `GET /api/v1/admin/reports/overview/` - Overview report
- `GET /api/v1/admin/reports/issuers/` - Issuers report
- `GET /api/v1/admin/reports/credentials/` - Credentials report
- `GET /api/v1/admin/reports/verifications/` - Verifications report
- `GET /api/v1/admin/reports/users/` - Users report

---

## User Roles & Permissions

### System Administrator
- Full access to all admin features
- Can approve/reject issuers
- Can suspend/reactivate users
- Can view all reports
- Can manage settings

### Issuer Admin
- Can only view own organization
- Can manage own credentials
- Can view own verification logs
- Limited settings access

### Verifier Admin
- Can view verification requests
- Can view verification logs
- Limited settings access

### Holder
- No admin access
- Can only view own credentials

---

## Best Practices

1. **Regular Backups**: Export reports regularly for backup
2. **Security**: Change password regularly and enable 2FA
3. **Monitoring**: Check dashboard daily for pending applications
4. **Notifications**: Configure notification preferences to stay informed
5. **Audit**: Review verification logs regularly for anomalies
6. **User Management**: Suspend inactive users to maintain security

---

## Support & Help

For issues or questions:
1. Check this quick reference guide
2. Review the full documentation
3. Contact the support team
4. Check system status page

---

**Last Updated**: May 10, 2026  
**Version**: 1.0.0

