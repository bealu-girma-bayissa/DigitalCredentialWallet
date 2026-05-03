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
  Sparkles,
  Shield,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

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
    return <Loader />;
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-slate-600 font-medium mb-4">Organization not found</p>
          <Button onClick={() => navigate('/admin/organizations')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pending Applications
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/20 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/admin/organizations')} 
              className="mb-4 text-white hover:bg-white/10 -ml-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Pending
            </Button>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-amber-200" />
                <span className="text-amber-200 text-sm font-medium">Application Review</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {organization.name}
              </h1>
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-500 text-white">
                  <Clock className="h-3 w-3 mr-1" />
                  Pending Review
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Organization Info and Submitter Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Organization Info */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="h-5 w-5 text-indigo-600" />
                Organization Info
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Name</Label>
                <p className="font-semibold text-slate-800 mt-1">{organization.name}</p>
              </div>
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Type</Label>
                <p className="font-semibold text-slate-800 mt-1">{organization.organization_type || 'Not specified'}</p>
              </div>
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Email</Label>
                <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                  <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{organization.official_email || 'Not provided'}</span>
                </p>
              </div>
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Phone</Label>
                <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                  <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span>{organization.official_phone || 'Not provided'}</span>
                </p>
              </div>
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Location</Label>
                <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                  <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span>{organization.city && organization.country
                    ? `${organization.city}, ${organization.country}`
                    : 'Not provided'}</span>
                </p>
              </div>
              {organization.address && (
                <div>
                  <Label className="text-slate-500 text-xs font-bold uppercase">Address</Label>
                  <p className="text-sm text-slate-700 mt-1">{organization.address}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submitter Info */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-indigo-600" />
                Submitter Info
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Created By</Label>
                <p className="font-semibold text-slate-800 mt-1">{organization.created_by || 'Unknown'}</p>
              </div>
              <div>
                <Label className="text-slate-500 text-xs font-bold uppercase">Submission Date</Label>
                <p className="text-sm text-slate-700 mt-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {new Date(organization.created_at).toLocaleDateString()}
                </p>
              </div>
              {organization.members && organization.members.length > 0 && (
                <>
                  <div>
                    <Label className="text-slate-500 text-xs font-bold uppercase">Primary Contact</Label>
                    <p className="text-sm text-slate-700 mt-1">{organization.members[0].user_email}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-xs font-bold uppercase">Role in Organization</Label>
                    <p className="font-semibold text-slate-800 mt-1 capitalize">{organization.members[0].role_in_org}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Documents */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-indigo-600" />
              Documents ({organization.documents?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!organization.documents || organization.documents.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium mb-1">No documents uploaded</p>
                <p className="text-sm text-slate-500">No verification documents provided</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {organization.documents.map((doc) => (
                  <div key={doc.id} className="p-4 border-2 border-slate-200 rounded-xl hover:border-indigo-300 transition-all bg-white">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 bg-indigo-100 rounded-xl">
                          <FileText className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 uppercase">{doc.document_type}</p>
                          <p className="text-sm text-slate-600 truncate">{doc.file_name}</p>
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <Badge variant={doc.is_verified ? 'default' : 'secondary'} className={cn(
                          doc.is_verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        )}>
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
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <CardTitle className="text-lg">Verification Notes</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Textarea
              placeholder="Add your verification notes here..."
              value={verificationNotes}
              onChange={(e) => setVerificationNotes(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </CardContent>
        </Card>

        {/* Trust Level Selection */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="h-5 w-5 text-indigo-600" />
              Trust Level
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => setTrustLevel('high')}
                className={cn(
                  "p-6 border-2 rounded-xl text-center transition-all",
                  trustLevel === 'high'
                    ? 'border-emerald-500 bg-emerald-50 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                )}
              >
                <div className="w-12 h-12 mx-auto mb-3 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="font-bold text-lg text-slate-800">HIGH</div>
                <div className="text-sm text-slate-600 mt-1">University/Government</div>
              </button>
              <button
                onClick={() => setTrustLevel('medium')}
                className={cn(
                  "p-6 border-2 rounded-xl text-center transition-all",
                  trustLevel === 'medium'
                    ? 'border-indigo-500 bg-indigo-50 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                )}
              >
                <div className="w-12 h-12 mx-auto mb-3 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="font-bold text-lg text-slate-800">MEDIUM</div>
                <div className="text-sm text-slate-600 mt-1">Company/NGO</div>
              </button>
              <button
                onClick={() => setTrustLevel('low')}
                className={cn(
                  "p-6 border-2 rounded-xl text-center transition-all",
                  trustLevel === 'low'
                    ? 'border-amber-500 bg-amber-50 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                )}
              >
                <div className="w-12 h-12 mx-auto mb-3 bg-amber-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>
                <div className="font-bold text-lg text-slate-800">LOW</div>
                <div className="text-sm text-slate-600 mt-1">Limited Trust</div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button 
                size="lg" 
                onClick={() => setIsApproveDialogOpen(true)} 
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle className="h-5 w-5 mr-2" />
                Approve
              </Button>
              <Button 
                size="lg" 
                variant="destructive" 
                onClick={() => setIsRejectDialogOpen(true)} 
                className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700"
              >
                <XCircle className="h-5 w-5 mr-2" />
                Reject
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => navigate('/admin/organizations')} 
                className="w-full sm:w-auto"
              >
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
    </div>
  );
}
