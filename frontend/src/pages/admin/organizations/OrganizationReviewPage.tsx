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
  CheckCircle2,
  XCircle,
  Download,
  Eye,
  Clock,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Calendar,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Info,
  Fingerprint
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
      if (data.status === 'approved' || data.status === 'suspended') {
        navigate(`/admin/organizations/${id}/details`, { replace: true });
        return;
      }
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
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-gray-400 font-medium animate-pulse">Initializing Review Workspace...</p>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center max-w-md bg-white p-12 rounded-3xl shadow-2xl border border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building2 className="h-10 w-10 text-gray-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 font-poppins">Identity Not Found</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">The organization profile you are trying to review could not be retrieved from the trust registry.</p>
          <Button 
            onClick={() => navigate('/admin/organizations')}
            className="w-full bg-white hover:bg-slate-800 h-12 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Registry
          </Button>
        </div>
      </div>
    );
  }

  // Define color theme based on organization type
  const isEdu = organization.organization_type?.toLowerCase().includes('edu') || organization.organization_type?.toLowerCase().includes('university');
  const isGov = organization.organization_type?.toLowerCase().includes('gov') || organization.organization_type?.toLowerCase().includes('ministry');
  
  const themeClass = isEdu 
    ? "from-indigo-900 via-slate-900 to-indigo-950" 
    : isGov 
      ? "from-emerald-900 via-slate-900 to-emerald-950"
      : "from-slate-900 via-blue-950 to-slate-900";

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Dynamic Glassmorphic Header */}
      <div className={cn(
        "relative pt-12 pb-24 px-6 overflow-hidden bg-gradient-to-br shadow-2xl",
        themeClass
      )}>
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gray-50 rounded-full -mr-64 -mt-64 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-500/10 rounded-full -ml-32 -mb-32 blur-3xl" />
        
        <div className="max-w-[1400px] mx-auto relative z-10">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/admin/organizations')} 
            className="mb-8 text-gray-900/70 hover:text-gray-900 hover:bg-gray-100 -ml-3 rounded-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Registry Management
          </Button>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
                  <Fingerprint className="w-6 h-6 text-indigo-300" />
                </div>
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 backdrop-blur-sm px-3 py-1 rounded-full font-medium tracking-wide">
                  <Clock className="h-3.5 w-3.5 mr-1.5" />
                  PENDING ACCREDITATION
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 font-poppins tracking-tight">
                {organization.name}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-gray-900/60 text-sm md:text-base font-medium">
                <span className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  {organization.organization_type}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {organization.city}, {organization.country}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Submitted {new Date(organization.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                className="bg-gray-50 border-gray-200 text-gray-900 hover:bg-gray-100 hover:border-white/20 h-12 rounded-xl backdrop-blur-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 -mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Organization Details */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Detailed Info Card */}
            <Card className="border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
              <CardHeader className="border-b border-slate-100 px-8 py-6 flex flex-row items-center justify-between bg-white">
                <CardTitle className="text-xl font-bold text-slate-800 font-poppins">Entity Profile</CardTitle>
                <div className="p-2 bg-slate-50 rounded-lg text-gray-500">
                  <Info className="w-5 h-5" />
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-1">
                    <Label className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Official Email</Label>
                    <p className="text-slate-700 font-semibold flex items-center gap-2 hover:text-indigo-600 cursor-pointer transition-colors">
                      <Mail className="w-4 h-4 opacity-40" />
                      {organization.official_email || 'Not provided'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Official Phone</Label>
                    <p className="text-slate-700 font-semibold flex items-center gap-2">
                      <Phone className="w-4 h-4 opacity-40" />
                      {organization.official_phone || 'Not provided'}
                    </p>
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <Label className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Registered Address</Label>
                    <p className="text-slate-700 font-semibold leading-relaxed mt-1">
                      {organization.address || 'Address information not available in this application.'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Evidence & Documents */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold text-slate-800 font-poppins">Accreditation Evidence</h2>
                <Badge variant="secondary" className="bg-slate-200 text-slate-700">{organization.documents?.length || 0} FILES</Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {organization.documents?.map((doc) => (
                  <div key={doc.id} className="group relative bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                    <div className="flex items-start gap-4">
                      <div className="p-4 bg-slate-50 group-hover:bg-indigo-50 rounded-2xl transition-colors">
                        <FileText className="w-8 h-8 text-gray-500 group-hover:text-indigo-600 transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0 pr-8">
                        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">{doc.document_type}</p>
                        <p className="font-bold text-slate-800 truncate mb-1">{doc.file_name}</p>
                        <p className="text-[10px] text-gray-400 font-medium uppercase">{new Date(doc.uploaded_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 bg-white text-gray-900 rounded-lg shadow-lg hover:scale-110 transition-transform">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {!organization.documents?.length && (
                  <div className="col-span-full py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-gray-500">
                    <AlertCircle className="w-12 h-12 mb-2 opacity-20" />
                    <p className="font-medium">No legal documents submitted</p>
                  </div>
                )}
              </div>
            </div>

            {/* Audit Logs / Notes */}
            <Card className="border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
              <CardHeader className="border-b border-slate-100 px-8 py-6 bg-slate-50/50">
                <CardTitle className="text-lg font-bold text-slate-800">Verification Internal Notes</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <Textarea
                  placeholder="Record your findings from the manual verification process..."
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  className="min-h-[150px] bg-slate-50 border-slate-200 rounded-2xl focus:ring-indigo-500 focus:border-indigo-500 p-4 leading-relaxed"
                />
                <p className="mt-3 text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3" />
                  Notes will be archived in the permanent audit trail
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Decisions & Trust */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Primary Contact Card */}
            <Card className="border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
              <CardHeader className="bg-indigo-600 py-6 text-gray-900">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-center">Applicant Identity</CardTitle>
              </CardHeader>
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center border-4 border-white shadow-lg overflow-hidden">
                  <User className="w-10 h-10 text-gray-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{organization.members?.[0]?.user_email?.split('@')[0] || 'Applicant'}</h3>
                <p className="text-sm text-gray-400 mb-6 font-medium">{organization.members?.[0]?.user_email}</p>
                
                <div className="flex items-center justify-center gap-2 p-3 bg-slate-50 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-black text-slate-700 uppercase tracking-tighter">Verified Member Role</span>
                </div>
              </CardContent>
            </Card>

            {/* Trust Level Selector */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-800 font-poppins px-2">Assigned Trust Profile</h2>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'high', label: 'HIGH TRUST', sub: 'National Auth / University', icon: ShieldCheck, color: 'emerald' },
                  { id: 'medium', label: 'MEDIUM TRUST', sub: 'Verified Corporate / NGO', icon: ShieldAlert, color: 'indigo' },
                  { id: 'low', label: 'BASIC TRUST', sub: 'Restricted Capabilities', icon: ShieldQuestion, color: 'slate' },
                ].map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setTrustLevel(level.id as any)}
                    className={cn(
                      "relative p-5 rounded-2xl border-2 text-left transition-all duration-300 group overflow-hidden",
                      trustLevel === level.id 
                        ? `border-${level.color}-500 bg-${level.color}-50/50 shadow-lg shadow-${level.color}-500/10` 
                        : "border-slate-100 hover:border-slate-300 bg-white"
                    )}
                  >
                    <div className="flex items-center gap-4 relative z-10">
                      <div className={cn(
                        "p-3 rounded-xl transition-colors",
                        trustLevel === level.id ? `bg-${level.color}-500 text-gray-900` : "bg-slate-50 text-gray-500 group-hover:bg-slate-100"
                      )}>
                        <level.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className={cn(
                          "text-xs font-black tracking-widest",
                          trustLevel === level.id ? `text-${level.color}-700` : "text-gray-500"
                        )}>{level.label}</p>
                        <p className="text-xs text-slate-600 font-medium">{level.sub}</p>
                      </div>
                    </div>
                    {trustLevel === level.id && (
                      <div className={`absolute top-0 right-0 p-2 bg-${level.color}-500 text-gray-900 rounded-bl-xl`}>
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Final Actions */}
            <div className="p-2 space-y-4">
              <Button 
                onClick={() => setIsApproveDialogOpen(true)}
                className="w-full h-16 rounded-2xl bg-white hover:bg-slate-800 text-gray-900 font-bold text-lg shadow-2xl shadow-slate-900/20 group"
              >
                ACCREDIT ISSUER
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setIsRejectDialogOpen(true)}
                className="w-full h-12 rounded-xl text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-bold"
              >
                <XCircle className="w-4 h-4 mr-2" />
                DECLINE APPLICATION
              </Button>
            </div>

          </div>
        </div>
      </div>

      {/* Floating Header Label for Scroll */}
      <div className="fixed top-0 inset-x-0 h-1 bg-indigo-600 z-[60] scale-x-0 transition-transform origin-left" id="scroll-progress" />

      {/* Dialogs remain functional but can be updated visually too */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[32px] border-0 shadow-2xl p-8">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <ShieldCheck className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="text-center">
              <DialogTitle className="text-2xl font-bold font-poppins">Confirm Accreditation</DialogTitle>
              <DialogDescription className="mt-2 text-gray-400 leading-relaxed text-base">
                You are about to legally authorize <strong>{organization.name}</strong> as a trusted issuer in the national registry with <strong>{trustLevel.toUpperCase()}</strong> trust level.
              </DialogDescription>
            </div>
          </DialogHeader>
          <div className="bg-slate-50 rounded-2xl p-6 my-6 border border-slate-100">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Post-Approval Workflow</h4>
            <ul className="space-y-3">
              {[
                "Assign cryptographic DID and keys",
                "Activate all organization member profiles",
                "Enable credential template creation",
                "Send formal digital confirmation"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <div className="w-5 h-5 bg-white border border-slate-200 rounded-full flex items-center justify-center text-[10px] text-indigo-600 font-bold">{i+1}</div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter className="gap-3 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsApproveDialogOpen(false)} className="flex-1 rounded-xl h-12 font-bold text-gray-400">
              Go Back
            </Button>
            <Button onClick={handleApprove} disabled={isProcessing} className="flex-1 bg-emerald-600 hover:bg-emerald-700 rounded-xl h-12 font-bold shadow-lg shadow-emerald-600/20">
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : "YES, ACCREDIT"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[32px] border-0 shadow-2xl p-8">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="h-8 w-8 text-rose-600" />
            </div>
            <div className="text-center">
              <DialogTitle className="text-2xl font-bold font-poppins">Decline Application</DialogTitle>
              <DialogDescription className="mt-2 text-gray-400 text-base">
                Please provide a clear justification for rejecting the application of <strong>{organization.name}</strong>.
              </DialogDescription>
            </div>
          </DialogHeader>
          <div className="py-6">
            <Label htmlFor="reason" className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 block">Legally Defensible Reason</Label>
            <Textarea
              id="reason"
              placeholder="e.g., Provided University Charter is expired. Business license does not match the official name."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={5}
              className="rounded-2xl border-slate-200 bg-slate-50 p-4 text-sm"
            />
          </div>
          <DialogFooter className="gap-3 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsRejectDialogOpen(false)} className="flex-1 rounded-xl h-12 font-bold text-gray-400">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isProcessing} className="flex-1 bg-rose-600 hover:bg-rose-700 rounded-xl h-12 font-bold shadow-lg shadow-rose-600/20">
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : "CONFIRM REJECTION"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
