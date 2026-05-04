import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Save, 
  User, 
  Bell, 
  Shield, 
  Camera,
  Key,
  CheckCircle2,
  Activity,
  LogIn,
  Settings2,
  Volume2,
  Vibrate,
  Smartphone,
  Eye,
  History,
  Lock
} from 'lucide-react';
import { useAuth } from '@/core/auth/useAuth';
import { toast } from 'sonner';

export function VerifierSettingsPage() {
  const { user, changePassword } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  
  const [profile, setProfile] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    organization: user?.organization?.name || '',
    bio: 'Professional Verifier',
  });

  const [verification, setVerification] = useState({
    audioFeedback: true,
    hapticFeedback: true,
    autoProcess: true,
    strictMode: false,
    historyRetention: '90',
    maskPII: true,
  });

  const [notifications, setNotifications] = useState({
    emailVerifications: true,
    emailReports: true,
    emailAlerts: true,
    pushNotifications: true,
  });

  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    sessionTimeout: 30,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [activityLog] = useState([
    {
      id: 1,
      type: 'login',
      action: 'Successful Login',
      description: 'Logged in from Chrome on Windows',
      timestamp: '2026-04-22 10:30 AM',
    },
    {
      id: 2,
      type: 'settings',
      action: 'Settings Updated',
      description: 'Changed notification preferences',
      timestamp: '2026-04-21 03:15 PM',
    },
    {
      id: 3,
      type: 'verification',
      action: 'Credential Verified',
      description: 'Verified 15 credentials successfully',
      timestamp: '2026-04-21 02:45 PM',
    },
    {
      id: 4,
      type: 'security',
      action: 'Password Changed',
      description: 'Password was updated successfully',
      timestamp: '2026-04-20 11:20 AM',
    },
  ]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Notification settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSecurity = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Security settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveVerification = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Verification preferences updated');
    } catch (error) {
      toast.error('Failed to update verification settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!security.currentPassword || !security.newPassword || !security.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (security.newPassword !== security.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (security.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setIsSaving(true);
    try {
      await changePassword(security.currentPassword, security.newPassword);
      
      setSecurity(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error) {
      // Error is already handled by toast in useAuth
    } finally {
      setIsSaving(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'login': return <LogIn className="h-4 w-4" />;
      case 'settings': return <Settings2 className="h-4 w-4" />;
      case 'verification': return <CheckCircle2 className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'login': return 'bg-[#009A44]/10 text-[#009A44]';
      case 'settings': return 'bg-cyan-500/10 text-cyan-600';
      case 'verification': return 'bg-green-500/10 text-green-600';
      case 'security': return 'bg-yellow-500/10 text-yellow-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Settings</h1>
          <p className="text-gray-600 mt-2 text-lg">
            Manage your verifier profile and preferences
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#009A44]/10 text-[#009A44] px-4 py-2 rounded-full border border-[#009A44]/20 shadow-sm">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-semibold text-sm">Verified Organization Account</span>
        </div>
      </div>

      <Tabs defaultValue="profile" className="flex flex-col md:flex-row gap-8">
        {/* Left Sidebar Navigation */}
        <div className="w-full md:w-64 flex-shrink-0">
          <TabsList className="flex flex-col h-auto w-full space-y-2 bg-transparent p-0">
            <TabsTrigger 
              value="profile" 
              className="w-full justify-start gap-3 data-[state=active]:bg-[#009A44] data-[state=active]:text-white border border-transparent hover:bg-gray-50 data-[state=active]:hover:bg-[#009A44] py-3 px-4 rounded-xl shadow-sm transition-all text-gray-600 font-medium text-base"
            >
              <User className="h-5 w-5" />
              Profile
            </TabsTrigger>
            <TabsTrigger 
              value="verification" 
              className="w-full justify-start gap-3 data-[state=active]:bg-[#009A44] data-[state=active]:text-white border border-transparent hover:bg-gray-50 data-[state=active]:hover:bg-[#009A44] py-3 px-4 rounded-xl shadow-sm transition-all text-gray-600 font-medium text-base"
            >
              <CheckCircle2 className="h-5 w-5" />
              Verification
            </TabsTrigger>
            <TabsTrigger 
              value="notifications" 
              className="w-full justify-start gap-3 data-[state=active]:bg-[#009A44] data-[state=active]:text-white border border-transparent hover:bg-gray-50 data-[state=active]:hover:bg-[#009A44] py-3 px-4 rounded-xl shadow-sm transition-all text-gray-600 font-medium text-base"
            >
              <Bell className="h-5 w-5" />
              Notifications
            </TabsTrigger>
            <TabsTrigger 
              value="security" 
              className="w-full justify-start gap-3 data-[state=active]:bg-[#009A44] data-[state=active]:text-white border border-transparent hover:bg-gray-50 data-[state=active]:hover:bg-[#009A44] py-3 px-4 rounded-xl shadow-sm transition-all text-gray-600 font-medium text-base"
            >
              <Shield className="h-5 w-5" />
              Security
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 max-w-4xl">
          {/* Profile Tab */}
          <TabsContent value="profile" className="mt-0 focus-visible:outline-none focus-visible:ring-0 space-y-6">
            <Card className="border-0 shadow-lg bg-white overflow-hidden rounded-2xl">
              <div className="h-32 bg-gradient-to-r from-[#009A44]/20 via-[#009A44]/10 to-transparent relative"></div>
              <CardContent className="pt-0 relative px-6 sm:px-8 pb-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-12 mb-8">
                  {/* Avatar */}
                  <div className="relative">
                    <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#009A44] to-[#007A35] flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <User className="h-12 w-12 text-white" />
                      )}
                    </div>
                    <Button 
                      size="icon" 
                      className="absolute bottom-1 right-1 rounded-full h-8 w-8 bg-[#009A44] hover:bg-[#007A35] shadow-sm border-2 border-white"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="h-3.5 w-3.5" />
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file && file.type.startsWith('image/')) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setAvatarPreview(reader.result as string);
                            toast.success('Profile photo updated');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                  <div className="flex-1 pb-2">
                    <h2 className="text-2xl font-bold text-gray-900">Verifier Administrator</h2>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#009A44]/10 text-[#009A44] border border-[#009A44]/20">
                        System Administrator
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-gray-700 font-medium">Full Name</Label>
                    <Input
                      id="fullName"
                      value={profile.fullName}
                      onChange={(e) => setProfile(prev => ({ ...prev, fullName: e.target.value }))}
                      className="focus:ring-[#009A44] border-gray-200 h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                      className="focus:ring-[#009A44] border-gray-200 h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+251911234567"
                      className="focus:ring-[#009A44] border-gray-200 h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Organization</Label>
                    <Input value={profile.organization} disabled className="bg-gray-50 border-gray-200 h-11 text-gray-500" />
                  </div>
                </div>

                <div className="flex justify-end pt-8 mt-8 border-t border-gray-100">
                  <Button onClick={handleSaveProfile} disabled={isSaving} className="bg-[#009A44] hover:bg-[#007A35] gap-2 px-6 h-11">
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Profile'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Verification Tab */}
          <TabsContent value="verification" className="mt-0 focus-visible:outline-none focus-visible:ring-0 space-y-6">
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 px-6 sm:px-8 py-6">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-[#009A44]/10 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-[#009A44]" />
                  </div>
                  Verification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8 px-6 sm:px-8 pb-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-green-50 text-[#009A44]">
                        <Volume2 className="h-6 w-6" />
                      </div>
                      <div>
                        <Label className="font-semibold text-base text-gray-900">Audio Feedback</Label>
                        <p className="text-sm text-gray-500 mt-0.5">Beep on successful scan</p>
                      </div>
                    </div>
                    <Switch 
                      checked={verification.audioFeedback}
                      onCheckedChange={(checked) => setVerification(prev => ({ ...prev, audioFeedback: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-green-50 text-[#009A44]">
                        <Vibrate className="h-6 w-6" />
                      </div>
                      <div>
                        <Label className="font-semibold text-base text-gray-900">Haptic Feedback</Label>
                        <p className="text-sm text-gray-500 mt-0.5">Vibrate on success (Mobile)</p>
                      </div>
                    </div>
                    <Switch 
                      checked={verification.hapticFeedback}
                      onCheckedChange={(checked) => setVerification(prev => ({ ...prev, hapticFeedback: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-green-50 text-[#009A44]">
                        <Smartphone className="h-6 w-6" />
                      </div>
                      <div>
                        <Label className="font-semibold text-base text-gray-900">Auto-Process Scan</Label>
                        <p className="text-sm text-gray-500 mt-0.5">Skip manual "Verify" click</p>
                      </div>
                    </div>
                    <Switch 
                      checked={verification.autoProcess}
                      onCheckedChange={(checked) => setVerification(prev => ({ ...prev, autoProcess: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-green-50 text-[#009A44]">
                        <Eye className="h-6 w-6" />
                      </div>
                      <div>
                        <Label className="font-semibold text-base text-gray-900">Mask Sensitive Info</Label>
                        <p className="text-sm text-gray-500 mt-0.5">Blur PII after initial check</p>
                      </div>
                    </div>
                    <Switch 
                      checked={verification.maskPII}
                      onCheckedChange={(checked) => setVerification(prev => ({ ...prev, maskPII: checked }))}
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-gray-200 bg-gray-50/50">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-xl bg-white shadow-sm text-[#009A44]">
                      <History className="h-6 w-6" />
                    </div>
                    <div>
                      <Label className="font-semibold text-base text-gray-900">History Retention</Label>
                      <p className="text-sm text-gray-500 mt-0.5">How long to store verification logs</p>
                    </div>
                  </div>
                  <select 
                    className="w-full p-3.5 rounded-xl border border-gray-200 bg-white focus:ring-[#009A44] focus:border-[#009A44] transition-all outline-none text-gray-700 shadow-sm"
                    value={verification.historyRetention}
                    onChange={(e) => setVerification(prev => ({ ...prev, historyRetention: e.target.value }))}
                  >
                    <option value="30">30 Days</option>
                    <option value="90">90 Days (Recommended)</option>
                    <option value="365">1 Year</option>
                    <option value="0">Forever</option>
                  </select>
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100">
                  <Button onClick={handleSaveVerification} disabled={isSaving} className="bg-[#009A44] hover:bg-[#007A35] gap-2 px-6 h-11">
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Preferences'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="mt-0 focus-visible:outline-none focus-visible:ring-0 space-y-6">
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 px-6 sm:px-8 py-6">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-[#009A44]/10 rounded-lg">
                    <Bell className="h-5 w-5 text-[#009A44]" />
                  </div>
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8 px-6 sm:px-8 pb-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Email Verifications</Label>
                      <p className="text-sm text-gray-500 mt-1">Receive email for each verification</p>
                    </div>
                    <Switch 
                      checked={notifications.emailVerifications}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailVerifications: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Weekly Reports</Label>
                      <p className="text-sm text-gray-500 mt-1">Receive weekly verification summary</p>
                    </div>
                    <Switch 
                      checked={notifications.emailReports}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailReports: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Security Alerts</Label>
                      <p className="text-sm text-gray-500 mt-1">Get notified about security events</p>
                    </div>
                    <Switch 
                      checked={notifications.emailAlerts}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailAlerts: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Push Notifications</Label>
                      <p className="text-sm text-gray-500 mt-1">Enable browser push notifications</p>
                    </div>
                    <Switch 
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, pushNotifications: checked }))}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100">
                  <Button onClick={handleSaveNotifications} disabled={isSaving} className="bg-[#009A44] hover:bg-[#007A35] gap-2 px-6 h-11">
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Notifications'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="mt-0 focus-visible:outline-none focus-visible:ring-0 space-y-8">
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 px-6 sm:px-8 py-6">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-[#009A44]/10 rounded-lg">
                    <Shield className="h-5 w-5 text-[#009A44]" />
                  </div>
                  Security Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8 px-6 sm:px-8 pb-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Two-Factor Authentication</Label>
                      <p className="text-sm text-gray-500 mt-1">Add an extra layer of security</p>
                    </div>
                    <Switch 
                      checked={security.twoFactorEnabled}
                      onCheckedChange={(checked) => setSecurity(prev => ({ ...prev, twoFactorEnabled: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between p-5 rounded-2xl border border-gray-200 bg-white">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Session Timeout</Label>
                      <p className="text-sm text-gray-500 mt-1">Auto-logout after inactivity (minutes)</p>
                    </div>
                    <Input 
                      type="number" 
                      className="w-24 focus:ring-[#009A44] h-11 text-center"
                      value={security.sessionTimeout}
                      onChange={(e) => setSecurity(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) || 30 }))}
                    />
                  </div>
                </div>

                <div className="pt-8 border-t border-gray-100">
                  <h4 className="text-lg font-semibold text-gray-900 mb-6">Change Password</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword" className="text-gray-700 font-medium">Current Password</Label>
                      <Input 
                        id="currentPassword" 
                        type="password"
                        value={security.currentPassword}
                        onChange={(e) => setSecurity(prev => ({ ...prev, currentPassword: e.target.value }))}
                        className="focus:ring-[#009A44] h-11 border-gray-200"
                      />
                    </div>
                    <div className="hidden sm:block"></div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className="text-gray-700 font-medium">New Password</Label>
                      <Input 
                        id="newPassword" 
                        type="password"
                        value={security.newPassword}
                        onChange={(e) => setSecurity(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="focus:ring-[#009A44] h-11 border-gray-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">Confirm New Password</Label>
                      <Input 
                        id="confirmPassword" 
                        type="password"
                        value={security.confirmPassword}
                        onChange={(e) => setSecurity(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className="focus:ring-[#009A44] h-11 border-gray-200"
                      />
                    </div>
                  </div>
                  <Button onClick={handleChangePassword} disabled={isSaving} className="mt-6 bg-[#009A44] hover:bg-[#007A35] gap-2 px-6 h-11">
                    <Key className="h-4 w-4" />
                    Update Password
                  </Button>
                </div>

                <div className="flex justify-end pt-8 mt-8 border-t border-gray-100">
                  <Button onClick={handleSaveSecurity} disabled={isSaving} className="bg-[#009A44] hover:bg-[#007A35] gap-2 px-6 h-11">
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Security'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Activity Log */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 px-6 sm:px-8 py-6">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-[#009A44]/10 rounded-lg">
                    <Activity className="h-5 w-5 text-[#009A44]" />
                  </div>
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8 px-6 sm:px-8 pb-8">
                <div className="space-y-4">
                  {activityLog.map((log) => (
                    <div key={log.id} className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-[#009A44]/30 hover:shadow-sm transition-all bg-white">
                      <div className={`p-3 rounded-xl ${getActivityColor(log.type)}`}>
                        {getActivityIcon(log.type)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{log.action}</p>
                        <p className="text-sm text-gray-600 mt-0.5">{log.description}</p>
                        <p className="text-xs text-gray-400 mt-1.5 font-medium">{log.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
