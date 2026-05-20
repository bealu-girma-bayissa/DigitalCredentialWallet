import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import jsPDF from "jspdf";
import { toast } from "sonner";
import { authService } from "@/core/auth/authService";
import { getRedirectPath } from "@/core/routing/redirection";
import { registrationApi, RegisterPayload } from "@/core/api/registration";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

import { useAuth } from "@/app/providers/AuthProvider";

export function useRegistration() {
  const { login } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showRegistrationDialog, setShowRegistrationDialog] = useState(false);
  const [showHolderRegistrationDialog, setShowHolderRegistrationDialog] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRegistrationRole, setActiveRegistrationRole] = useState<'issuer' | 'verifier' | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('openLogin') === 'true') {
      setShowLoginDialog(true);
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('openLogin');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Reset active role when registration dialog closes
  useEffect(() => {
    if (!showRegistrationDialog) {
      setActiveRegistrationRole(null);
    }
  }, [showRegistrationDialog]);

  const getInitialRegData = (role?: 'issuer' | 'verifier') => ({
    role: role || ("" as any),
    full_name: "",
    email: "",
    phone: "",
    national_id: "",
    password: "",
    confirm_password: "",
    organization_name: "",
    organization_type: "",
    organization_type_name: "",
    official_email: "",
    official_phone: "",
    country: "Ethiopia",
    city: "",
    address: "",
    business_license: null,
    registration_cert: null,
    tax_cert: null,
    business_license_url: "",
    business_license_id: "",
    registration_cert_url: "",
    registration_cert_id: "",
    tax_cert_url: "",
    tax_cert_id: "",
    confirm_data: false,
    confirm_review: false,
    confirm_terms: false,
    submitted: false,
  });

  const [regData, setRegData] = useState(getInitialRegData());

  // Direct role-based open functions
  const openIssuerRegistration = useCallback(() => {
    setActiveRegistrationRole('issuer');
    setRegData(getInitialRegData('issuer'));
    setRegistrationStep(0);
    setShowRegistrationDialog(true);
  }, []);

  const openVerifierRegistration = useCallback(() => {
    setActiveRegistrationRole('verifier');
    setRegData(getInitialRegData('verifier'));
    setRegistrationStep(0);
    setShowRegistrationDialog(true);
  }, []);

  const openHolderRegistration = useCallback(() => {
    setShowHolderRegistrationDialog(true);
  }, []);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleLogin = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await login(data.email, data.password);
      toast.success("Identity verified successfully.");
      
      const redirectPath = getRedirectPath(response.user.role);
      navigate(redirectPath);
      
      setShowLoginDialog(false);
    } catch (error: any) {
      const errorCode = error.response?.data?.error;
      const errorMessage = error.response?.data?.message || error.response?.data?.detail;

      if (errorCode === 'PENDING_APPROVAL') {
        toast.error("Your organization registration is currently being audited by our security team. Access will be granted upon protocol verification.");
      } else if (errorCode === 'REJECTED') {
        toast.error("Access Denied: Your organization protocol was rejected during the verification audit. Please contact the federal administrator.");
      } else {
        toast.error(errorMessage || "Authentication failed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegistrationNext = () => {
    // Calculate effective step in the original flow (0=role,1=personal,2=org,3=docs,4=review)
    // When activeRegistrationRole is set, we skip step 0, so add 1 offset
    const effectiveStep = activeRegistrationRole ? registrationStep + 1 : registrationStep;

    if (effectiveStep === 0) {
      // Role selection step (only shown when no activeRegistrationRole)
      if (!regData.role) {
        return toast.error("Please select a role to proceed");
      }
      if (regData.role === 'holder') {
        setShowRegistrationDialog(false);
        setShowHolderRegistrationDialog(true);
        return;
      }
      // issuer or verifier: proceed to personal info
      setRegistrationStep(prev => prev + 1);
      return;
    }

    if (effectiveStep === 1) {
      // Personal info validation
      if (!regData.full_name || regData.full_name.length < 3) {
        return toast.error("Full name must be at least 3 characters");
      }
      if (!regData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) {
        return toast.error("Valid email address required");
      }
      if (!regData.phone) {
        return toast.error("Phone number required");
      }
      if (!regData.national_id || regData.national_id.length < 5) {
        return toast.error("National ID/Passport must be at least 5 characters");
      }
      if (!regData.password || regData.password.length < 8) {
        return toast.error("Security policy minimum (8 characters) not met");
      }
      if (!/[a-zA-Z]/.test(regData.password) || !/[0-9]/.test(regData.password)) {
        return toast.error("Password must contain both letters and numbers");
      }
      if (regData.password !== regData.confirm_password) {
        return toast.error("Credential signature mismatch");
      }
      setRegistrationStep(prev => prev + 1);
    } else if (effectiveStep === 2) {
      // Organization validation
      if (
        !regData.organization_name ||
        !regData.organization_type ||
        !regData.official_email ||
        !regData.official_phone ||
        !regData.city ||
        !regData.address
      ) {
        return toast.error("Institutional telemetry incomplete");
      }
      setRegistrationStep(prev => prev + 1);
    } else if (effectiveStep === 3) {
      // Documents validation - make optional for now
      // Documents can be uploaded but are not required for submission
      setRegistrationStep(prev => prev + 1);
    }
  };

  const handleFileUpload = async (field: string, file: File | null) => {
    if (!file) {
      // File cleared: remove associated data
      setRegData(prev => ({
        ...prev,
        [field]: null,
        [`${field}_url`]: '',
        [`${field}_id`]: ''
      }));
      return;
    }

    setRegData(prev => ({ ...prev, [field]: file }));
    
    try {
      const result = await registrationApi.uploadDocument(field, file);
      
      setRegData(prev => ({
        ...prev,
        [`${field}_url`]: result.document_url,
        [`${field}_id`]: result.document_id
      }));
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || error?.message || `Failed to upload ${field.replace('_', ' ')}`;
      setRegData(prev => ({
        ...prev,
        [field]: null,
        [`${field}_url`]: '',
        [`${field}_id`]: ''
      }));
      toast.error(errorMessage);
    }
  };

  const handleRegistrationSubmit = async () => {
    if (!regData.confirm_data || !regData.confirm_review || !regData.confirm_terms) {
      return toast.error("You must agree to all terms before submitting");
    }

    setIsLoading(true);
    try {
      const payload: RegisterPayload = {
        personal: {
          email: regData.email,
          password: regData.password,
          role: regData.role as 'issuer' | 'verifier',
          username: regData.full_name,
          national_id: regData.national_id,
          phone: regData.phone
        },
        organization: {
          name: regData.organization_name,
          organization_type: regData.organization_type,
          official_email: regData.official_email,
          official_phone: regData.official_phone,
          country: regData.country,
          city: regData.city,
          address: regData.address
        },
        confirm_data: regData.confirm_data
      };

      const response = await registrationApi.submitRegistration(payload);
      
      if (response.success) {
        toast.success("Registration submitted successfully!");
        setRegData({ ...regData, submitted: true });
        
        // Close dialog after 2 seconds
        setTimeout(() => {
          setShowRegistrationDialog(false);
          // Reset state
          setRegistrationStep(0);
          setActiveRegistrationRole(null);
          setRegData(getInitialRegData());
        }, 2000);
      } else {
        toast.error(response.message || "Registration failed");
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || 
                          error?.response?.data?.message ||
                          error?.message || 
                          "Failed to submit registration";
      toast.error(errorMessage);
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateApplicationFormPdf = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Organization Setup Application", 20, 25);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 32);
    doc.setDrawColor(0, 154, 68);
    doc.setLineWidth(1);
    doc.line(20, 35, 190, 35);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Instructions", 20, 45);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    const instructions = [
      "1. Print this form and have it signed by the organization's authorized signatory.",
      "2. Scan the signed form along with required organizational documents.",
      "3. Submit the scanned packet through the online portal or deliver to the ministry."
    ];
    let yPos = 53;
    instructions.forEach(inst => {
      doc.text(inst, 20, yPos);
      yPos += 8;
    });
    doc.save("Organization_Setup_Application.pdf");
  };

  return {
    showLoginDialog,
    setShowLoginDialog,
    showRegistrationDialog,
    setShowRegistrationDialog,
    showHolderRegistrationDialog,
    setShowHolderRegistrationDialog,
    registrationStep,
    setRegistrationStep,
    showPassword,
    setShowPassword,
    isLoading,
    regData,
    setRegData,
    loginForm,
    handleLogin,
    handleRegistrationNext,
    handleRegistrationSubmit,
    handleFileUpload,
    handleDownloadApplicationForm: generateApplicationFormPdf,
    activeRegistrationRole,
    openIssuerRegistration,
    openVerifierRegistration,
    openHolderRegistration,
  };
}
