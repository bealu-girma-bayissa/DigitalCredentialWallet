import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader } from '@/shared/components/Loader';
import { useVerifierProfile, useUpdateVerifierProfile, useVerifierApiKeys } from '@/modules/verifier/features/profile';
import { ProfileCard, ApiKeysList } from '@/modules/verifier/features/profile/components';
import { Settings } from 'lucide-react';
import { VerifierPageShell } from '@/modules/verifier/layout/VerifierPageShell';
import { toast } from 'sonner';

export function VerifierSettingsPage() {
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

  useEffect(() => {
    if (!profile) return;
    setFormData({
      verifier_type: profile.verifier_type || '',
      purpose: profile.purpose || '',
      contact_email: profile.contact_email || '',
      contact_phone: profile.contact_phone || '',
    });
  }, [profile]);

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
    <VerifierPageShell
      title="Settings"
      description="Manage your verifier profile, contact details, and API keys."
      maxWidth="full"
    >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile & Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            {profile && <ProfileCard profile={profile} />}

            {/* Settings Form */}
            <Card className="border border-[#E2DDD4] shadow-sm rounded-2xl">
              <CardHeader className="border-b border-[#E2DDD4] bg-[#FAFAF7] rounded-t-2xl">
                <CardTitle className="text-lg font-bold text-[#1A2820] flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#D4A953]" />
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

                <div className="pt-4 border-t border-[#E2DDD4]">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || updateProfile.isPending}
                    className="w-full bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold"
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
    </VerifierPageShell>
  );
}
