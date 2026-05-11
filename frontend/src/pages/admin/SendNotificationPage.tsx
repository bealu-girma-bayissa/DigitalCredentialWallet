import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Send, Users, Building2, User, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { useSendNotification } from '@/modules/admin/features/notifications';

function SendNotificationPage() {
  const navigate = useNavigate();
  const [recipientType, setRecipientType] = useState<'all_users' | 'all_holders' | 'all_issuers' | 'all_verifiers' | 'specific_user' | 'specific_organization'>('all_users');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [targetOrganizationId, setTargetOrganizationId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sendNotificationMutation = useSendNotification();

  const recipientOptions = [
    { value: 'all_users', label: 'All Users', icon: Globe, description: 'Send to all active users' },
    { value: 'all_holders', label: 'All Credential Holders', icon: Users, description: 'Send to all holders' },
    { value: 'all_issuers', label: 'All Issuers', icon: Building2, description: 'Send to all issuers' },
    { value: 'all_verifiers', label: 'All Verifiers', icon: Users, description: 'Send to all verifiers' },
    { value: 'specific_user', label: 'Specific User', icon: User, description: 'Send to one user' },
    { value: 'specific_organization', label: 'Specific Organization', icon: Building2, description: 'Send to organization members' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!message.trim()) {
      newErrors.message = 'Message is required';
    }
    if (recipientType === 'specific_user' && !targetUserId.trim()) {
      newErrors.targetUserId = 'User ID is required';
    }
    if (recipientType === 'specific_organization' && !targetOrganizationId.trim()) {
      newErrors.targetOrganizationId = 'Organization ID is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors below');
      return;
    }

    try {
      await sendNotificationMutation.mutateAsync({
        title,
        message,
        recipientType: recipientType as any,
        targetUserId: recipientType === 'specific_user' ? targetUserId : undefined,
        targetOrganizationId: recipientType === 'specific_organization' ? targetOrganizationId : undefined,
      });

      // Reset form
      setTitle('');
      setMessage('');
      setTargetUserId('');
      setTargetOrganizationId('');
      setRecipientType('all_users');

      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 1500);
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (sendNotificationMutation.isPending) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Bell className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Send Notification</h1>
              <p className="text-sm text-slate-600">Send messages to users across the platform</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recipient Selection */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-lg font-bold text-slate-800">Select Recipients</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recipientOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setRecipientType(option.value as any)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        recipientType === option.value
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-slate-200 bg-white hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <option.icon className={`w-5 h-5 mt-1 ${
                          recipientType === option.value ? 'text-indigo-600' : 'text-slate-400'
                        }`} />
                        <div>
                          <p className="font-medium text-slate-900">{option.label}</p>
                          <p className="text-xs text-slate-600 mt-1">{option.description}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Specific User/Organization */}
            {(recipientType === 'specific_user' || recipientType === 'specific_organization') && (
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                  <CardTitle className="text-lg font-bold text-slate-800">
                    {recipientType === 'specific_user' ? 'Select User' : 'Select Organization'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {recipientType === 'specific_user' && (
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">User ID</label>
                      <Input
                        placeholder="Enter user UUID"
                        value={targetUserId}
                        onChange={(e) => setTargetUserId(e.target.value)}
                        className={errors.targetUserId ? 'border-rose-500' : ''}
                      />
                      {errors.targetUserId && (
                        <p className="text-xs text-rose-600 mt-1">{errors.targetUserId}</p>
                      )}
                    </div>
                  )}
                  {recipientType === 'specific_organization' && (
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">Organization ID</label>
                      <Input
                        placeholder="Enter organization UUID"
                        value={targetOrganizationId}
                        onChange={(e) => setTargetOrganizationId(e.target.value)}
                        className={errors.targetOrganizationId ? 'border-rose-500' : ''}
                      />
                      {errors.targetOrganizationId && (
                        <p className="text-xs text-rose-600 mt-1">{errors.targetOrganizationId}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Message Content */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-lg font-bold text-slate-800">Message Content</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Title</label>
                  <Input
                    placeholder="Notification title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={errors.title ? 'border-rose-500' : ''}
                  />
                  {errors.title && (
                    <p className="text-xs text-rose-600 mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Message</label>
                  <Textarea
                    placeholder="Write your notification message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    className={errors.message ? 'border-rose-500' : ''}
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-600 mt-1">{errors.message}</p>
                  )}
                  <p className="text-xs text-slate-500 mt-2">{message.length} characters</p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                className="bg-indigo-600 hover:bg-indigo-700"
                onClick={handleSend}
                disabled={sendNotificationMutation.isPending}
              >
                <Send className="w-4 h-4 mr-2" />
                {sendNotificationMutation.isPending ? 'Sending...' : 'Send Notification'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/admin/dashboard')}
              >
                Cancel
              </Button>
            </div>
          </div>

          {/* Preview Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-lg sticky top-24">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-lg font-bold text-slate-800">Preview</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Recipients</p>
                    <Badge className="bg-indigo-100 text-indigo-700">
                      {recipientOptions.find(o => o.value === recipientType)?.label}
                    </Badge>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs text-slate-600 mb-2">Notification Preview</p>
                    <div className="space-y-2">
                      <p className="font-semibold text-slate-900 text-sm">
                        {title || 'Notification Title'}
                      </p>
                      <p className="text-sm text-slate-700 line-clamp-4">
                        {message || 'Your notification message will appear here...'}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-900">
                      ℹ️ This notification will be sent to all selected recipients immediately.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendNotificationPage;
