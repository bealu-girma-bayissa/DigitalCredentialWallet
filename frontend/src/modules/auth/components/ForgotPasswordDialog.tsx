import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, Mail, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { forgotPassword } from "@/core/api/user";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCodeSent: (email: string) => void;
}

export function ForgotPasswordDialog({
  open,
  onOpenChange,
  onCodeSent,
}: ForgotPasswordDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await forgotPassword({ email: data.email });
      setSentEmail(data.email);
      setCodeSent(true);
      toast.success("Reset code sent! Check your email.");
      onCodeSent(data.email);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.error || "Failed to send reset code";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCodeSent(false);
    setSentEmail("");
    form.reset();
  };

  const handleClose = () => {
    handleReset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md rounded-2xl p-0 border border-[#E2DDD4] bg-[#F7F5F0] overflow-hidden shadow-2xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-[#D4A953] to-[#009A44] h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
          {!codeSent ? (
            <>
              {/* Icon and Title */}
              <div className="mb-8 text-center space-y-3">
                <div className="h-16 w-16 mx-auto bg-white rounded-2xl flex items-center justify-center shadow-md border border-[#E2DDD4] p-2">
                  <img
                    src="/ethiologo.png"
                    alt="Ethiopia Logo"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-[#1A2820]">Reset Password</h2>
                  <p className="text-sm text-[#4A5351]">Enter your official email to receive a recovery code</p>
                </div>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  {/* Email Field */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-bold text-[#1A2820]">Email Address</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                            <Input
                              placeholder="you@organization.gov.et"
                              type="email"
                              disabled={isLoading}
                              {...field}
                              className="h-12 pl-12 pr-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />}
                    {isLoading ? "Sending..." : "Send Reset Code"}
                  </Button>

                  {/* Back Button */}
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full text-[#4A5351] hover:text-[#1A2820] hover:bg-white/40"
                    onClick={handleClose}
                    disabled={isLoading}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Login
                  </Button>
                </form>
              </Form>
            </>
          ) : (
            <>
              {/* Success Message */}
              <div className="mb-8 text-center space-y-3">
                <div className="h-14 w-14 mx-auto bg-[#EEF7F1] rounded-2xl flex items-center justify-center shadow-md border border-[#009A44]/20">
                  <CheckCircle2 className="h-7 w-7 text-[#009A44]" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-[#1A2820]">Check Your Email</h2>
                  <p className="text-sm text-[#4A5351] max-w-xs mx-auto">
                    We've sent a recovery code to <span className="font-bold text-[#1A2820]">{sentEmail}</span>
                  </p>
                </div>
              </div>

              {/* Info Box */}
              <div className="mb-6 p-4 bg-[#EEF7F1]/55 rounded-xl border border-[#009A44]/20 flex gap-3">
                <AlertCircle className="h-5 w-5 text-[#009A44] flex-shrink-0 mt-0.5" />
                <div className="text-sm text-[#1A4A2E]">
                  <p className="font-bold mb-1">Didn't receive the code?</p>
                  <p className="text-xs text-[#4A7A5A]">Please check your spam/junk folder or try sending it again.</p>
                </div>
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <Button
                  type="button"
                  className="w-full h-12 bg-[#009A44] hover:bg-[#007A34] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg"
                  onClick={handleClose}
                >
                  Proceed to Reset Password
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-[#D6CFC4] text-[#4A5351] hover:bg-white/40"
                  onClick={handleReset}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Send New Code
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
