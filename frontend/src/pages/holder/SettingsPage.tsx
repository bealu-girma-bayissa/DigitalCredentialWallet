/**
 * Settings Page
 * 
 * Professional holder account and preference settings
 * Manage profile, notifications, privacy, and account security
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useHolderProfile,
  useUpdateProfile,
  useHolderSettings,
  useUpdateSettings,
  useUpdateNotificationPreferences,
  useUpdatePrivacySettings,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { User, Bell, Lock, Trash2, Shield, Calendar, Phone, MapPin, CheckCircle2, AlertCircle, Download, Eye, EyeOff, Copy, Wallet, Key, Camera } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profile } = useHolderProfile();
  const { data: settings } = useHolderSettings();
  const { mutate: updateProfile } = useUpdateProfile();
  const { mutate: updateSettings } = useUpdateSettings();
  const { mutate: updateNotifications } = useUpdateNotificationPreferences();
  const { mutate: updatePrivacy } = useUpdatePrivacySettings();

  const [profileForm, setProfileForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notificationForm, setNotificationForm] = useState({
    emailNotifications: settings?.emailNotifications || false,
    pushNotifications: settings?.pushNotifications || false,
    notificationsEnabled: settings?.notificationsEnabled || false,
  });

  const [privacyForm, setPrivacyForm] = useState({
    privacyLevel: (settings?.privacyLevel as 'public' | 'private' | 'restricted') || 'private',
    autoShareEnabled: settings?.autoShareEnabled || false,
  });

  const [showFullDID, setShowFullDID] = useState(false);

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: `${label} copied to clipboard`,
    });
  };

  const handleDownloadProfile = () => {
    if (!profile) return;
    
    const profileJSON = JSON.stringify(profile, null, 2);
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(profileJSON)}`);
    element.setAttribute('download', `profile-${profile.national_id || profile.id}.json`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    toast({
      title: 'Downloaded',
      description: 'Profile data downloaded successfully',
    });
  };

  const handleProfileSave = () => {
    updateProfile(profileForm);
  };

  const handleNotificationsSave = () => {
    updateNotifications(notificationForm);
  };

  const handlePrivacySave = () => {
    updatePrivacy(privacyForm);
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-2">
          Manage your account, preferences, and security settings.
        </p>
      </div>

      {/* Settings tabs */}
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-lg">
          <TabsTrigger value="profile" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <Lock className="w-4 h-4" />
            <span className="hidden sm:inline">Privacy</span>
          </TabsTrigger>
          <TabsTrigger value="danger" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-rose-600">
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Danger</span>
          </TabsTrigger>
        </TabsList>

        {/* Profile tab */}
        <TabsContent value="profile" className="space-y-6 mt-6">
          {/* National ID Verification Status */}
          {profile?.national_id_verified !== undefined && (
            <Card className={`border-l-4 ${profile.national_id_verified ? 'border-l-green-500 bg-green-50/30' : 'border-l-yellow-500 bg-yellow-50/30'}`}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  {profile.national_id_verified ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`font-semibold ${profile.national_id_verified ? 'text-green-900' : 'text-yellow-900'}`}>
                      {profile.national_id_verified ? 'National ID Verified' : 'National ID Pending Verification'}
                    </p>
                    <p className={`text-sm mt-1 ${profile.national_id_verified ? 'text-green-700' : 'text-yellow-700'}`}>
                      {profile.national_id_verified 
                        ? 'Your national ID has been verified through eKYC'
                        : 'Your national ID is pending verification'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* National ID Information */}
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Shield className="w-5 h-5 text-indigo-600" />
                National ID Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* National ID */}
                {profile?.national_id && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase">National ID</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 font-mono font-semibold text-slate-900">
                        {profile.national_id}
                      </div>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleCopyToClipboard(profile.national_id || '', 'National ID')}
                        className="h-10 w-10"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Phone Number */}
                {profile?.phone_number && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number
                    </label>
                    <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-900">
                      {profile.phone_number}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Identity Information */}
          {profile?.identity && (
            <Card className="border-2 border-indigo-100 bg-white">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                  <User className="w-5 h-5 text-indigo-600" />
                  Identity Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Profile Photo */}
                {profile.identity.photo && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      Profile Photo
                    </label>
                    <div className="flex justify-center">
                      <img 
                        src={profile.identity.photo} 
                        alt="Profile" 
                        className="w-32 h-32 rounded-lg border-2 border-indigo-200 object-cover"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase">Full Name</label>
                    <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 font-semibold text-slate-900">
                      {profile.identity.full_name}
                    </div>
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Date of Birth
                    </label>
                    <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-900">
                      {profile.identity.dob ? new Date(profile.identity.dob).toLocaleDateString() : 'Not provided'}
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase">Gender</label>
                    <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-900 capitalize">
                      {profile.identity.gender || 'Not provided'}
                    </div>
                  </div>

                  {/* FAYDA Sub */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-600 uppercase">FAYDA Subject ID</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm text-slate-900 truncate">
                        {profile.identity?.fayda_sub}
                      </div>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleCopyToClipboard(profile.identity?.fayda_sub || '', 'FAYDA Sub')}
                        className="h-10 w-10 flex-shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600 uppercase flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Address
                  </label>
                  <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-900 whitespace-pre-wrap">
                    {profile.identity.address || 'Not provided'}
                  </div>
                </div>

                {/* eKYC Timestamp */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600 uppercase">eKYC Verified At</label>
                  <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-900">
                    {new Date(profile.identity.ekyc_timestamp).toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Wallet Information */}
          {profile?.wallet && (
            <Card className="border-l-4 border-l-[#009A44]">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-[#009A44]" />
                  Wallet Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">Wallet Name</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 font-semibold text-gray-900">
                    {profile.wallet.name}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">Wallet ID</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 font-mono text-xs text-gray-900 truncate">
                      {profile.wallet?.id}
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => handleCopyToClipboard(profile.wallet?.id || '', 'Wallet ID')}
                      className="h-10 w-10 flex-shrink-0"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">Device ID</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 font-mono text-xs text-gray-900 break-all">
                    {profile.wallet.device_id || 'Not set'}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">Created</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-900">
                    {new Date(profile.wallet.created_at).toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* DID Information */}
          {profile?.did && (
            <Card className="border-l-4 border-l-[#009A44]">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Key className="w-5 h-5 text-[#009A44]" />
                  Decentralized ID
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">DID</label>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 font-mono text-xs text-gray-900 break-all">
                      {showFullDID ? profile.did : `${profile.did?.substring(0, 30)}...`}
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setShowFullDID(!showFullDID)}
                      className="h-10 w-10 flex-shrink-0"
                    >
                      {showFullDID ? '−' : '+'}
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => handleCopyToClipboard(profile.did || '', 'DID')}
                      className="h-10 w-10 flex-shrink-0"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-900">
                    Your Decentralized Identifier (DID) is a unique identifier that you control. It's used to sign and verify your credentials.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Account Information */}
          <Card className="border-l-4 border-l-gray-400">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-transparent pb-4">
              <CardTitle className="text-lg">Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {profile?.id && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">User ID</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 font-mono text-xs text-gray-900 truncate">
                      {profile.id}
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => handleCopyToClipboard(profile.id, 'User ID')}
                      className="h-10 w-10 flex-shrink-0"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-600 uppercase">Member Since</label>
                <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-900">
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>

              {profile?.last_sync_at && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase">Last Sync</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-900">
                    {new Date(profile.last_sync_at).toLocaleString()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Download Profile */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2 flex-1"
              onClick={handleDownloadProfile}
            >
              <Download className="w-4 h-4" />
              Download Profile
            </Button>
          </div>
        </TabsContent>

        {/* Notifications tab */}
        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Bell className="w-5 h-5 text-indigo-600" />
                Notification Preferences
              </CardTitle>
              <p className="text-sm text-slate-600 mt-2">Control how you receive updates</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <Label className="text-base font-semibold text-slate-900">Enable Notifications</Label>
                  <p className="text-sm text-slate-600 mt-1">
                    Receive notifications about your credentials and shares
                  </p>
                </div>
                <Switch
                  checked={notificationForm.notificationsEnabled}
                  onCheckedChange={(checked) =>
                    setNotificationForm({
                      ...notificationForm,
                      notificationsEnabled: checked,
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <Label className="text-base font-semibold text-slate-900">Email Notifications</Label>
                  <p className="text-sm text-slate-600 mt-1">
                    Receive important updates via email
                  </p>
                </div>
                <Switch
                  checked={notificationForm.emailNotifications}
                  onCheckedChange={(checked) =>
                    setNotificationForm({
                      ...notificationForm,
                      emailNotifications: checked,
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <Label className="text-base font-semibold text-slate-900">Push Notifications</Label>
                  <p className="text-sm text-slate-600 mt-1">
                    Receive browser notifications for real-time updates
                  </p>
                </div>
                <Switch
                  checked={notificationForm.pushNotifications}
                  onCheckedChange={(checked) =>
                    setNotificationForm({
                      ...notificationForm,
                      pushNotifications: checked,
                    })
                  }
                />
              </div>

              <Button onClick={handleNotificationsSave} className="bg-indigo-600 hover:bg-indigo-700 font-semibold w-full">
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy tab */}
        <TabsContent value="privacy" className="space-y-6 mt-6">
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Lock className="w-5 h-5 text-indigo-600" />
                Privacy Settings
              </CardTitle>
              <p className="text-sm text-slate-600 mt-2">Control your data visibility and sharing</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="privacy-level" className="font-semibold text-slate-900">Privacy Level</Label>
                <select
                  id="privacy-level"
                  value={privacyForm.privacyLevel}
                  onChange={(e) =>
                    setPrivacyForm({
                      ...privacyForm,
                      privacyLevel: e.target.value as 'public' | 'private' | 'restricted',
                    })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-indigo-600 focus:ring-indigo-600 bg-white text-slate-900"
                >
                  <option value="public">Public - Anyone can see your profile</option>
                  <option value="private">Private - Only you can see your data</option>
                  <option value="restricted">Restricted - Only trusted verifiers can access</option>
                </select>
                <p className="text-xs text-slate-600 mt-2">Choose who can access your credential information</p>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <Label className="text-base font-semibold text-slate-900">Auto-Share Credentials</Label>
                  <p className="text-sm text-slate-600 mt-1">
                    Automatically share credentials with trusted verifiers
                  </p>
                </div>
                <Switch
                  checked={privacyForm.autoShareEnabled}
                  onCheckedChange={(checked) =>
                    setPrivacyForm({
                      ...privacyForm,
                      autoShareEnabled: checked,
                    })
                  }
                />
              </div>

              <Button onClick={handlePrivacySave} className="bg-indigo-600 hover:bg-indigo-700 font-semibold w-full">
                Save Privacy Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Danger zone tab */}
        <TabsContent value="danger" className="space-y-6 mt-6">
          {/* Export Data */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-600" />
                Export Your Data
              </CardTitle>
              <p className="text-sm text-gray-600 mt-2">Download a copy of all your data</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Download a complete copy of your credentials, shares, and account information in JSON format. This data is encrypted and can be imported into another system.
              </p>
              <Button variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50 gap-2">
                <Download className="w-4 h-4" />
                Export Data
              </Button>
            </CardContent>
          </Card>

          {/* Delete Account */}
          <Card className="border-l-4 border-l-red-500 bg-red-50/30">
            <CardHeader className="bg-gradient-to-r from-red-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-600" />
                Delete Account
              </CardTitle>
              <p className="text-sm text-red-700 mt-2">Permanent action - cannot be undone</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-sm text-red-900 font-semibold flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Deleting your account will permanently remove all your credentials, shares, and account data. This action cannot be reversed.</span>
                </p>
              </div>
              <Button variant="destructive" className="bg-red-600 hover:bg-red-700 gap-2 w-full">
                <Trash2 className="w-4 h-4" />
                Delete My Account
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
