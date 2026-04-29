import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  CheckCircle,
  XCircle,
  Download,
  Eye,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function OrganizationReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [trustLevel, setTrustLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      loadOrganizationDetails();
    }
  }, [id]);

  const loadOrganizationDetails = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await organizationsApi.getOrganizationDetails(id);
      setOrganization(data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to load organization details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    setIsProcessing(true);
    try {
      await organizationsApi.approveOrganization(id, trustLevel);
      toast.success(`Organization approved with ${trustLevel} trust level`);
      navigate('/admin/organizations');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to approve organization');
    } finally {
      setIsProcessing(false);
      setIsApproveDialogOpen(false);
    }
  };

  const handleReject = async () => {
    if (!id) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setIsProcessing(true);
    try {
      await organizationsApi.rejectOrganization(id, rejectionReason);
      toast.success('Organization rejected');
      navigate('/admin/organizations');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reject organization');
    } finally {
      setIsProcessing(false);
      setIsRejectDialogOpen(false);
    }
  };

  if (isLoading) {
    return <Loader fullScreen />;
  }

  if (!organization) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Organization not found</p>
          <Button onClick={() => navigate('/admin/organizations')} className="mt-4">
            Back to Pending Applications
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <Button variant="ghost" onClick={() => navigate('/admin/organizations')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Pending
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Reviewing: {organization.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-gray-600 text-sm">Status:</span>
              <Badge variant="secondary">
                <Clock className="h-3 w-3 mr-1" />
                Pending Review
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Organization Info and Submitter Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        {/* Organization Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Building2 className="h-5 w-5" />
              Organization Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-gray-500">Name</Label>
              <p className="font-medium">{organization.name}</p>
            </div>
            <div>
              <Label className="text-gray-500">Type</Label>
              <p>{organization.organization_type || 'Not specified'}</p>
            </div>
            <div>
              <Label className="text-gray-500">Email</Label>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">{organization.official_email || 'Not provided'}</span>
              </p>
            </div>
            <div>
              <Label className="text-gray-500">Phone</Label>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span>{organization.official_phone || 'Not provided'}</span>
              </p>
            </div>
            <div>
              <Label className="text-gray-500">Location</Label>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span>{organization.city && organization.country
                  ? `${organization.city}, ${organization.country}`
                  : 'Not provided'}</span>
              </p>
            </div>
            {organization.address && (
              <div>
                <Label className="text-gray-500">Address</Label>
                <p>{organization.address}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submitter Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <User className="h-5 w-5" />
              Submitter Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-gray-500">Created By</Label>
              <p>{organization.created_by || 'Unknown'}</p>
            </div>
            <div>
              <Label className="text-gray-500">Submission Date</Label>
              <p>{new Date(organization.created_at).toLocaleString()}</p>
            </div>
            {organization.members && organization.members.length > 0 && (
              <>
                <div>
                  <Label className="text-gray-500">Primary Contact</Label>
                  <p>{organization.members[0].user_email}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Role in Organization</Label>
                  <p className="capitalize">{organization.members[0].role_in_org}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Documents */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <FileText className="h-5 w-5" />
            Documents ({organization.documents?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!organization.documents || organization.documents.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No documents uploaded</p>
          ) : (
            <div className="space-y-3">
              {organization.documents.map((doc) => (
                <div key={doc.id} className="border rounded-lg p-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2">
                        <FileText className="h-5 w-5 text-gray-400 flex-shrink-0 mt-1" />
                        <div className="min-w-0">
                          <p className="font-medium">{doc.document_type.toUpperCase()}</p>
                          <p className="text-sm text-gray-500 truncate">{doc.file_name}</p>
                          <p className="text-xs text-gray-400">
                            Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <Badge variant={doc.is_verified ? 'default' : 'secondary'}>
                        {doc.is_verified ? (
                          <>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </>
                        )}
                      </Badge>
                      <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Verification Notes */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Verification Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Add your verification notes here..."
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Trust Level Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Trust Level</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => setTrustLevel('high')}
              className={`p-4 border-2 rounded-lg text-center transition-all ${
                trustLevel === 'high'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2 text-green-500">●</div>
              <div className="font-semibold">HIGH</div>
              <div className="text-sm text-gray-600">University/Government</div>
            </button>
            <button
              onClick={() => setTrustLevel('medium')}
              className={`p-4 border-2 rounded-lg text-center transition-all ${
                trustLevel === 'medium'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2 text-blue-500">●</div>
              <div className="font-semibold">MEDIUM</div>
              <div className="text-sm text-gray-600">Company/NGO</div>
            </button>
            <button
              onClick={() => setTrustLevel('low')}
              className={`p-4 border-2 rounded-lg text-center transition-all ${
                trustLevel === 'low'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2 text-yellow-500">●</div>
              <div className="font-semibold">LOW</div>
              <div className="text-sm text-gray-600">Limited Trust</div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Button size="lg" onClick={() => setIsApproveDialogOpen(true)} className="w-full sm:w-auto">
              <CheckCircle className="h-5 w-5 mr-2" />
              Approve
            </Button>
            <Button size="lg" variant="destructive" onClick={() => setIsRejectDialogOpen(true)} className="w-full sm:w-auto">
              <XCircle className="h-5 w-5 mr-2" />
              Reject
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/admin/organizations')} className="w-full sm:w-auto">
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Confirm Approval</DialogTitle>
            <DialogDescription>
              You are about to approve: <strong>{organization.name}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Trust Level: {trustLevel.toUpperCase()}</Label>
            </div>
            <div className="text-sm text-gray-600">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Approve the organization application</li>
                <li>Activate all organization members</li>
                <li>Send approval email to all members</li>
                <li>Allow organization to start issuing/verifying credentials</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleApprove} disabled={isProcessing} className="w-full sm:w-auto">
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirm Approval
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Confirm Rejection</DialogTitle>
            <DialogDescription>
              You are about to reject: <strong>{organization.name}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="reason">Reason for Rejection (Required)</Label>
              <Textarea
                id="reason"
                placeholder="e.g., Business license is expired. Please upload current license."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div className="text-sm text-gray-600">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Reject the organization application</li>
                <li>Send rejection email to all members with reason</li>
                <li>Allow user to submit a new application</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isProcessing} className="w-full sm:w-auto">
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Confirm Rejection
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
