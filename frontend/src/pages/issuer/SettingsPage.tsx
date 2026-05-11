import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import {
  useIssuerSettings,
  useUpdateBranding,
  useUpdateContactInfo,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useSecuritySettings,
  useUpdateSecuritySettings,
  useApiCredentials,
  useRegenerateApiCredentials,
  useAuditLog,
} from '@/modules/issuer/features/settings';
import {
  Settings,
  Palette,
  Mail,
  Lock,
  Key,
  Bell,
  Shield,
  Copy,
  RefreshCw,
  Eye,
  EyeOff,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

export function IssuerSettingsPage() {
  const [activeTab, setActiveTab] = useState('branding');
  const [showSecret, setShowSecret] = useState(false);

  // Queries
  const { data: settings, isLoading: settingsLoading } = useIssuerSettings();
  const { data: notifications } = useNotificationPreferences();
  const { data: security } = useSecuritySettings();
  const { data: apiCredentials } = useApiCredentials();
  const { data: auditLog } = useAuditLog();

  // Mutations
  const updateBrandingMutation = useUpdateBranding();
  const updateContactMutation = useUpdateContactInfo();
  const updateNotificationsMutation = useUpdateNotificationPreferences();
  const updateSecurityMutation = useUpdateSecuritySettings();
  const regenerateCredentialsMutation = useRegenerateApiCredentials();

  // Form states
  const [brandingForm, setBrandingForm] = useState({
    logo_url: settings?.branding.logo_url || '',
    seal_url: settings?.branding.seal_url || '',
    brand_color: settings?.branding.brand_color || '#000000',
  });

  const [contactForm, setContactForm] = useState({
    official_email: settings?.contact.email || '',
    official_phone: settings?.contact.phone || '',
    website_url: settings?.contact.website || '',
  });

  const handleUpdateBranding = async () => {
    try {
      await updateBrandingMutation.mutateAsync(brandingForm);
      toast.success('Branding updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update branding');
    }
  };

  const handleUpdateContact = async () => {
    try {
      await updateContactMutation.mutateAsync(contactForm);
      toast.success('Contact information updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update contact information');
    }
  };

  const handleRegenerateCredentials = async () => {
    if (!window.confirm('Are you sure? This will invalidate your current API credentials.')) {
      return;
    }
    try {
      await regenerateCredentialsMutation.mutateAsync();
      toast.success('API credentials regenerated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to regenerate credentials');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  if (settingsLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <Settings className="w-6 h-6 text-violet-200" />
              <span className="text-violet-200 text-sm font-medium">Configuration</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Issuer Settings
            </h1>
            <p className="text-violet-100 mt-2">
              Manage your organization's branding, contact information, and security settings
            </p>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-emerald-100 rounded-xl">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-0">Active</Badge>
              </div>
              <p className="text-sm font-medium text-slate-600 mb-1">Status</p>
              <p className="text-2xl font-bold text-slate-800 capitalize">
                {settings?.status.issuer_status || 'Pending'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-violet-100 rounded-xl">
                  <Clock className="w-6 h-6 text-violet-600" />
                </div>
              </div>
              <p className="text-sm font-medium text-slate-600 mb-1">Approved Date</p>
              <p className="text-lg font-bold text-slate-800">
                {settings?.status.approval_date
                  ? new Date(settings.status.approval_date).toLocaleDateString()
                  : 'N/A'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-sm font-medium text-slate-600 mb-1">Organization</p>
              <p className="text-lg font-bold text-slate-800 truncate">
                {settings?.profile.name || 'N/A'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Settings Tabs */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <CardTitle className="text-lg font-bold text-slate-800">Settings</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="branding" className="flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  <span className="hidden sm:inline">Branding</span>
                </TabsTrigger>
                <TabsTrigger value="contact" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span className="hidden sm:inline">Contact</span>
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  <span className="hidden sm:inline">Notifications</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span className="hidden sm:inline">Security</span>
                </TabsTrigger>
                <TabsTrigger value="api" className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  <span className="hidden sm:inline">API</span>
                </TabsTrigger>
              </TabsList>

              {/* Branding Tab */}
              <TabsContent value="branding" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Logo URL
                    </label>
                    <Input
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={brandingForm.logo_url}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, logo_url: e.target.value })
                      }
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Seal URL
                    </label>
                    <Input
                      type="url"
                      placeholder="https://example.com/seal.png"
                      value={brandingForm.seal_url}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, seal_url: e.target.value })
                      }
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Brand Color
                    </label>
                    <div className="flex gap-3">
                      <input
                        type="color"
                        value={brandingForm.brand_color}
                        onChange={(e) =>
                          setBrandingForm({ ...brandingForm, brand_color: e.target.value })
                        }
                        className="w-16 h-10 rounded-lg cursor-pointer"
                      />
                      <Input
                        type="text"
                        placeholder="#FF5733"
                        value={brandingForm.brand_color}
                        onChange={(e) =>
                          setBrandingForm({ ...brandingForm, brand_color: e.target.value })
                        }
                        className="flex-1 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleUpdateBranding}
                  disabled={updateBrandingMutation.isPending}
                  className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg"
                >
                  {updateBrandingMutation.isPending ? 'Saving...' : 'Save Branding'}
                </Button>
              </TabsContent>

              {/* Contact Tab */}
              <TabsContent value="contact" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Email
                    </label>
                    <Input
                      type="email"
                      placeholder="contact@example.com"
                      value={contactForm.official_email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, official_email: e.target.value })
                      }
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Phone
                    </label>
                    <Input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={contactForm.official_phone}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, official_phone: e.target.value })
                      }
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Website
                    </label>
                    <Input
                      type="url"
                      placeholder="https://example.com"
                      value={contactForm.website_url}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, website_url: e.target.value })
                      }
                      className="rounded-lg"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleUpdateContact}
                  disabled={updateContactMutation.isPending}
                  className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg"
                >
                  {updateContactMutation.isPending ? 'Saving...' : 'Save Contact Info'}
                </Button>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6 mt-6">
                {notifications && (
                  <div className="space-y-4">
                    {[
                      { key: 'email_on_credential_issued', label: 'Email on Credential Issued' },
                      { key: 'email_on_credential_revoked', label: 'Email on Credential Revoked' },
                      { key: 'email_on_bulk_job_complete', label: 'Email on Bulk Job Complete' },
                      { key: 'email_on_verification_activity', label: 'Email on Verification Activity' },
                      { key: 'email_on_account_status_change', label: 'Email on Account Status Change' },
                      { key: 'email_on_security_alert', label: 'Email on Security Alert' },
                      { key: 'push_notifications', label: 'Push Notifications' },
                    ].map((pref) => (
                      <label key={pref.key} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications[pref.key as keyof typeof notifications] as boolean}
                          onChange={(e) =>
                            updateNotificationsMutation.mutate({
                              [pref.key]: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded"
                        />
                        <span className="text-sm font-medium text-slate-700">{pref.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6 mt-6">
                {security && (
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex gap-3">
                        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-blue-900 mb-1">API Security</p>
                          <p className="text-sm text-blue-800">
                            Your API credentials are used to authenticate requests to our platform.
                            Keep them secure and never share them publicly.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">
                        API Rate Limit (requests/hour)
                      </label>
                      <Input
                        type="number"
                        value={security.api_rate_limit}
                        onChange={(e) =>
                          updateSecurityMutation.mutate({
                            api_rate_limit: parseInt(e.target.value),
                          })
                        }
                        className="rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">
                        Audit Log Retention (days)
                      </label>
                      <Input
                        type="number"
                        value={security.audit_log_retention_days}
                        onChange={(e) =>
                          updateSecurityMutation.mutate({
                            audit_log_retention_days: parseInt(e.target.value),
                          })
                        }
                        className="rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* API Tab */}
              <TabsContent value="api" className="space-y-6 mt-6">
                {apiCredentials && (
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-amber-900 mb-1">Keep Credentials Secure</p>
                          <p className="text-sm text-amber-800">
                            Never share your client secret. If compromised, regenerate immediately.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">
                        Client ID
                      </label>
                      <div className="flex gap-2">
                        <Input
                          type="text"
                          value={apiCredentials.client_id}
                          readOnly
                          className="rounded-lg bg-slate-50"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(apiCredentials.client_id)}
                          className="rounded-lg"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">
                        Client Secret
                      </label>
                      <div className="flex gap-2">
                        <Input
                          type={showSecret ? 'text' : 'password'}
                          value={apiCredentials.client_secret}
                          readOnly
                          className="rounded-lg bg-slate-50"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowSecret(!showSecret)}
                          className="rounded-lg"
                        >
                          {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(apiCredentials.client_secret)}
                          className="rounded-lg"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <Button
                      onClick={handleRegenerateCredentials}
                      disabled={regenerateCredentialsMutation.isPending}
                      variant="destructive"
                      className="rounded-lg"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      {regenerateCredentialsMutation.isPending ? 'Regenerating...' : 'Regenerate Credentials'}
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Audit Log */}
        {auditLog && auditLog.logs.length > 0 && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="text-lg font-bold text-slate-800">Audit Log</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {auditLog.logs.slice(0, 10).map((log) => (
                  <div key={log.id} className="flex items-start justify-between p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">{log.action}</p>
                      <p className="text-sm text-slate-600 mt-1">{log.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-slate-500">
                        <span>By: {log.performed_by}</span>
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
