import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Save,
  Shield,
  Bell,
  Database,
  Mail,
  Key
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export function AdminSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    emailNotifications: true,
    newOrganizationAlerts: true,
    systemAlerts: true,
    smtpServer: '',
    smtpPort: 587,
    fromEmail: '',
    smtpUsername: '',
    smtpPassword: '',
    apiRateLimit: 100,
    apiKeyExpiry: 365,
    autoBackup: true,
    backupFrequency: 24,
    retentionPeriod: 30,
  });

  const handleSettingChange = (key: string, value: boolean | string | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 lg:p-10">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">System Configuration</h1>
        <p className="text-slate-600 mt-1 sm:mt-2 text-sm sm:text-base">Manage system settings and preferences</p>
      </div>

      <div className="space-y-6 max-w-4xl">
        {/* Security Settings */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
              <Shield size={20} />
              Security Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">Two-Factor Authentication</Label>
                <p className="text-sm text-slate-500">Require 2FA for admin accounts</p>
              </div>
              <Switch 
                checked={settings.twoFactorAuth}
                onCheckedChange={(checked) => handleSettingChange('twoFactorAuth', checked)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base text-slate-900">Session Timeout</Label>
                <p className="text-sm text-slate-500">Auto-logout after inactivity (minutes)</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32 border-slate-300" 
                placeholder="30"
                value={settings.sessionTimeout}
                onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value) || 30)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base text-slate-900">Password Expiry</Label>
                <p className="text-sm text-slate-500">Days until password reset required</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32" 
                placeholder="90"
                value={settings.passwordExpiry}
                onChange={(e) => handleSettingChange('passwordExpiry', parseInt(e.target.value) || 90)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
              <Bell size={20} />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">Email Notifications</Label>
                <p className="text-sm text-gray-500">Send email alerts for important events</p>
              </div>
              <Switch 
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">New Organization Alerts</Label>
                <p className="text-sm text-gray-500">Notify when new organizations register</p>
              </div>
              <Switch 
                checked={settings.newOrganizationAlerts}
                onCheckedChange={(checked) => handleSettingChange('newOrganizationAlerts', checked)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">System Alerts</Label>
                <p className="text-sm text-gray-500">Notify about system errors and issues</p>
              </div>
              <Switch 
                checked={settings.systemAlerts}
                onCheckedChange={(checked) => handleSettingChange('systemAlerts', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Email Configuration */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
              <Mail size={20} />
              Email Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>SMTP Server</Label>
              <Input 
                placeholder="smtp.example.com"
                value={settings.smtpServer}
                onChange={(e) => handleSettingChange('smtpServer', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>SMTP Port</Label>
                <Input 
                  type="number" 
                  placeholder="587"
                  value={settings.smtpPort}
                  onChange={(e) => handleSettingChange('smtpPort', parseInt(e.target.value) || 587)}
                />
              </div>
              <div className="space-y-2">
                <Label>From Email</Label>
                <Input 
                  type="email" 
                  placeholder="noreply@example.com"
                  value={settings.fromEmail}
                  onChange={(e) => handleSettingChange('fromEmail', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>SMTP Username</Label>
              <Input 
                placeholder="username"
                value={settings.smtpUsername}
                onChange={(e) => handleSettingChange('smtpUsername', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>SMTP Password</Label>
              <Input 
                type="password" 
                placeholder="••••••••"
                value={settings.smtpPassword}
                onChange={(e) => handleSettingChange('smtpPassword', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* API Configuration */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
              <Key size={20} />
              API Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">API Rate Limiting</Label>
                <p className="text-sm text-gray-500">Limit API requests per minute</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32" 
                placeholder="100"
                value={settings.apiRateLimit}
                onChange={(e) => handleSettingChange('apiRateLimit', parseInt(e.target.value) || 100)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">API Key Expiry</Label>
                <p className="text-sm text-gray-500">Days until API keys expire</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32" 
                placeholder="365"
                value={settings.apiKeyExpiry}
                onChange={(e) => handleSettingChange('apiKeyExpiry', parseInt(e.target.value) || 365)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Database Settings */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
              <Database size={20} />
              Database Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">Auto Backup</Label>
                <p className="text-sm text-gray-500">Automatically backup database</p>
              </div>
              <Switch 
                checked={settings.autoBackup}
                onCheckedChange={(checked) => handleSettingChange('autoBackup', checked)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">Backup Frequency</Label>
                <p className="text-sm text-gray-500">Hours between backups</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32" 
                placeholder="24"
                value={settings.backupFrequency}
                onChange={(e) => handleSettingChange('backupFrequency', parseInt(e.target.value) || 24)}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Label className="text-base">Retention Period</Label>
                <p className="text-sm text-gray-500">Days to keep backups</p>
              </div>
              <Input 
                type="number" 
                className="w-full sm:w-32" 
                placeholder="30"
                value={settings.retentionPeriod}
                onChange={(e) => handleSettingChange('retentionPeriod', parseInt(e.target.value) || 30)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button size="lg" onClick={handleSave} disabled={isSaving} className="bg-indigo-600 hover:bg-indigo-700">
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </div>
    </div>
  );
}
