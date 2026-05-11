import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Settings, 
  Shield, 
  Bell, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Save, 
  Mail,
  Phone,
  Calendar,
  Key,
  Smartphone,
  LogOut
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useNavigate } from 'react-router-dom';
import { Loader } from '@/shared/components/Loader';
import {
  useAdminProfile,
  useUpdateProfile,
  useChangePassword,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useSecuritySettings,
  useDisableTwoFactor,
  useEnableTwoFactor,
  useActiveSessions,
} from '@/modules/admin/features/settings';

export function AdminSettingsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [twoFactorOpen, setTwoFactorOpen] = useState(false);

  // API Hooks
  const { data: profileData, isLoading: profileLoading } = useAdminProfile();
  const { data: notificationsData } = useNotificationPreferences();
  const { data: securityData } = useSecuritySettings();
  const { data: sessionsData } = useActiveSessions();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const updateNotificationsMutation = useUpdateNotificationPreferences();
  const enableTwoFactorMutation = useEnableTwoFactor();
  const disableTwoFactorMutation = useDisableTwoFactor();

  // Profile state
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organization: '',
    role: '',
    joinDate: '',
  });

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailOnNewIssuer: true,
    emailOnCredentialIssued: true,
    emailOnVerification: true,
    emailOnUserActivity: false,
    emailOnSecurityAlert: true,
    smsOnSecurityAlert: true,
    pushNotifications: true,
  });

  // Security settings
  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    lastPasswordChange: '',
    loginAttempts: 0,
    sessionTimeout: 30,
    ipWhitelist: false,
  });

  // Update local state when API data loads
  useEffect(() => {
    if (profileData) {
      setProfile({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        organization: profileData.organization || '',
        role: profileData.role || '',
        joinDate: profileData.joinDate || '',
      });
    }
  }, [profileData]);

  useEffect(() => {
    if (notificationsData) {
      setNotifications(notificationsData);
    }
  }, [notificationsData]);

  useEffect(() => {
    if (securityData) {
      setSecurity(securityData);
    }
  }, [securityData]);

  const handleProfileUpdate = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
      });
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setChangePasswordOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleNotificationUpdate = async () => {
    try {
      await updateNotificationsMutation.mutateAsync(notifications);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleTwoFactorToggle = async () => {
    try {
      if (security.twoFactorEnabled) {
        await disableTwoFactorMutation.mutateAsync();
        setSecurity({ ...security, twoFactorEnabled: false });
      } else {
        await enableTwoFactorMutation.mutateAsync();
      }
      setTwoFactorOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (profileLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Settings className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
              <p className="text-sm text-slate-600">Manage your account and preferences</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-lg sticky top-24">
              <CardContent className="p-0">
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'profile'
                        ? 'bg-indigo-50 border-l-4 border-indigo-600 text-indigo-600'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <User className="w-5 h-5" />
                    <span className="font-medium">Profile</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('security')}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'security'
                        ? 'bg-indigo-50 border-l-4 border-indigo-600 text-indigo-600'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Shield className="w-5 h-5" />
                    <span className="font-medium">Security</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('notifications')}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'notifications'
                        ? 'bg-indigo-50 border-l-4 border-indigo-600 text-indigo-600'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bell className="w-5 h-5" />
                    <span className="font-medium">Notifications</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Profile Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b">
                    <div>
                      <p className="text-sm font-medium text-slate-600 mb-1">First Name</p>
                      <Input
                        value={profile.firstName}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                        className="h-10"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-600 mb-1">Last Name</p>
                      <Input
                        value={profile.lastName}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                        className="h-10"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-600 mb-1 flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email Address
                      </p>
                      <Input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="h-10"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-600 mb-1 flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </p>
                      <Input
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="h-10"
                      />
                    </div>
                  </div>

                  {/* Account Information */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-800">Account Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-600 mb-1">Organization</p>
                        <p className="font-medium text-slate-900">{profile.organization}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-600 mb-1">Role</p>
                        <Badge className="bg-indigo-100 text-indigo-700">{profile.role}</Badge>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-600 mb-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Member Since
                        </p>
                        <p className="font-medium text-slate-900">{new Date(profile.joinDate).toLocaleDateString()}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-600 mb-1">Account Status</p>
                        <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700"
                      onClick={handleProfileUpdate}
                      disabled={updateProfileMutation.isPending}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline">Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                {/* Password Section */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-indigo-600" />
                      Password & Authentication
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium text-slate-900">Password</p>
                        <p className="text-sm text-slate-600 mt-1">Last changed: {security.lastPasswordChange}</p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setChangePasswordOpen(true)}
                      >
                        <Key className="w-4 h-4 mr-2" />
                        Change Password
                      </Button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium text-slate-900">Two-Factor Authentication</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {security.twoFactorEnabled ? 'Enabled' : 'Disabled'} - Add an extra layer of security
                        </p>
                      </div>
                      <Button
                        variant={security.twoFactorEnabled ? 'destructive' : 'default'}
                        onClick={() => setTwoFactorOpen(true)}
                      >
                        <Smartphone className="w-4 h-4 mr-2" />
                        {security.twoFactorEnabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Session Security */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-indigo-600" />
                      Session Security
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">Session Timeout</p>
                          <p className="text-sm text-slate-600 mt-1">Auto-logout after {security.sessionTimeout} minutes of inactivity</p>
                        </div>
                        <select className="px-3 py-2 border border-slate-300 rounded-lg text-slate-900">
                          <option value="15">15 minutes</option>
                          <option value="30" selected>30 minutes</option>
                          <option value="60">1 hour</option>
                          <option value="120">2 hours</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">Failed Login Attempts</p>
                          <p className="text-sm text-slate-600 mt-1">Current: {security.loginAttempts}</p>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-700">Safe</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Active Sessions */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Active Sessions</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    {sessionsData && sessionsData.length > 0 ? (
                      sessionsData.map((session) => (
                        <div key={session.id} className={`flex items-center justify-between p-4 rounded-lg border ${
                          session.isCurrent ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <div>
                            <p className="font-medium text-slate-900">{session.device} • {session.browser}</p>
                            <p className="text-sm text-slate-600 mt-1">{session.ipAddress}</p>
                          </div>
                          <Badge className={session.isCurrent ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                            {session.isCurrent ? 'Current' : 'Active'}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-slate-500 py-4">No active sessions</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-indigo-600" />
                    Notification Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Email Notifications */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-4">Email Notifications</h3>
                    <div className="space-y-3">
                      {[
                        { key: 'emailOnNewIssuer', label: 'New Issuer Applications', desc: 'Get notified when new issuers apply' },
                        { key: 'emailOnCredentialIssued', label: 'Credentials Issued', desc: 'Receive updates on credential issuance' },
                        { key: 'emailOnVerification', label: 'Verification Activity', desc: 'Get notified of verification requests' },
                        { key: 'emailOnUserActivity', label: 'User Activity', desc: 'Track user login and activity' },
                        { key: 'emailOnSecurityAlert', label: 'Security Alerts', desc: 'Important security notifications' },
                      ].map((item) => (
                        <label key={item.key} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications[item.key as keyof typeof notifications] as boolean}
                            onChange={(e) =>
                              setNotifications({
                                ...notifications,
                                [item.key]: e.target.checked,
                              })
                            }
                            className="mt-1 w-4 h-4 rounded border-slate-300"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{item.label}</p>
                            <p className="text-sm text-slate-600">{item.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* SMS & Push Notifications */}
                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-slate-800 mb-4">Other Notifications</h3>
                    <div className="space-y-3">
                      <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.smsOnSecurityAlert}
                          onChange={(e) =>
                            setNotifications({
                              ...notifications,
                              smsOnSecurityAlert: e.target.checked,
                            })
                          }
                          className="mt-1 w-4 h-4 rounded border-slate-300"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">SMS Security Alerts</p>
                          <p className="text-sm text-slate-600">Receive critical security alerts via SMS</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.pushNotifications}
                          onChange={(e) =>
                            setNotifications({
                              ...notifications,
                              pushNotifications: e.target.checked,
                            })
                          }
                          className="mt-1 w-4 h-4 rounded border-slate-300"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">Push Notifications</p>
                          <p className="text-sm text-slate-600">Receive browser push notifications</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700"
                      onClick={handleNotificationUpdate}
                      disabled={updateNotificationsMutation.isPending}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {updateNotificationsMutation.isPending ? 'Saving...' : 'Save Preferences'}
                    </Button>
                    <Button variant="outline">Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Current Password</Label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">New Password</Label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="Enter new password"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Confirm Password</Label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Confirm new password"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangePasswordOpen(false)}>Cancel</Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handlePasswordChange}
              disabled={changePasswordMutation.isPending}
            >
              {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Two-Factor Authentication Dialog */}
      <Dialog open={twoFactorOpen} onOpenChange={setTwoFactorOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">
              {security.twoFactorEnabled ? 'Disable' : 'Enable'} Two-Factor Authentication
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                {security.twoFactorEnabled
                  ? 'Two-factor authentication is currently enabled. Disabling it will reduce your account security.'
                  : 'Two-factor authentication adds an extra layer of security to your account. You will need to enter a code from your authenticator app when logging in.'}
              </p>
            </div>
            {!security.twoFactorEnabled && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">Steps to enable:</p>
                <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
                  <li>Download an authenticator app (Google Authenticator, Authy, etc.)</li>
                  <li>Scan the QR code with your app</li>
                  <li>Enter the 6-digit code to verify</li>
                </ol>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTwoFactorOpen(false)}>Cancel</Button>
            <Button
              className={security.twoFactorEnabled ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'}
              onClick={handleTwoFactorToggle}
              disabled={enableTwoFactorMutation.isPending || disableTwoFactorMutation.isPending}
            >
              {security.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
