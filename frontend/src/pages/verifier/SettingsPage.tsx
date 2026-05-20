import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader } from '@/shared/components/Loader';
import { useVerifierProfile, useUpdateVerifierProfile, useVerifierApiKeys } from '@/modules/verifier/features/profile';
import { ProfileCard, ApiKeysList } from '@/modules/verifier/features/profile/components';
import { Settings, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function VerifierSettingsPage() {
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } = useVerifierProfile();
  const { data: apiKeysData, isLoading: keysLoading } = useVerifierApiKeys();
  const updateProfile = useUpdateVerifierProfile();

  const [formData, setFormData] = useState({
    verifier_type: profile?.verifier_type || '',
    purpose: profile?.purpose || '',
    contact_email: profile?.contact_email || '',
    contact_phone: profile?.contact_phone || '',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile.mutateAsync(formData);
      toast.success('Settings saved successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  if (profileLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/verifier')}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <Settings className="w-8 h-8 text-violet-600" />
                Verifier Settings
              </h1>
              <p className="text-slate-600 mt-1">
                Manage your verifier profile and API keys
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile & Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            {profile && <ProfileCard profile={profile} />}

            {/* Settings Form */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-lg font-bold text-slate-800">
                  Profile Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label htmlFor="verifier_type">Verifier Type</Label>
                  <Input
                    id="verifier_type"
                    name="verifier_type"
                    value={formData.verifier_type}
                    onChange={handleInputChange}
                    placeholder="e.g., Employer, Institution"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="purpose">Purpose of Verification</Label>
                  <Textarea
                    id="purpose"
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    placeholder="Describe the purpose of your verification activities"
                    className="mt-2 min-h-[100px]"
                  />
                </div>

                <div>
                  <Label htmlFor="contact_email">Contact Email</Label>
                  <Input
                    id="contact_email"
                    name="contact_email"
                    type="email"
                    value={formData.contact_email}
                    onChange={handleInputChange}
                    placeholder="contact@example.com"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="contact_phone">Contact Phone</Label>
                  <Input
                    id="contact_phone"
                    name="contact_phone"
                    value={formData.contact_phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 000-0000"
                    className="mt-2"
                  />
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || updateProfile.isPending}
                    className="w-full"
                  >
                    {isSaving || updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - API Keys */}
          <div>
            <ApiKeysList
              keys={apiKeysData?.results || []}
              isLoading={keysLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
