import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
      <DialogContent className="max-w-md rounded-2xl p-0 border-none bg-white overflow-hidden shadow-2xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
          {!codeSent ? (
            <>
              {/* Icon and Title */}
              <div className="mb-8 text-center space-y-3">
                <div className="h-14 w-14 mx-auto bg-gradient-to-br from-teal-100 to-emerald-100 rounded-2xl flex items-center justify-center shadow-md">
                  <Mail className="h-7 w-7 text-teal-600" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
                  <p className="text-sm text-gray-400">Enter your email address and we'll send you a reset code</p>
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
                        <FormLabel className="text-sm font-semibold text-slate-700">Email Address</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 group-focus-within:text-teal-600 transition-colors" />
                            <Input
                              placeholder="you@institution.edu.et"
                              type="email"
                              disabled={isLoading}
                              {...field}
                              className="h-12 pl-12 pr-4 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all placeholder:text-gray-500 text-slate-900"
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
                    className="w-full h-12 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-gray-900 font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? "Sending..." : "Send Reset Code"}
                  </Button>

                  {/* Back Button */}
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full text-teal-600 hover:text-teal-700 hover:bg-teal-50"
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
                <div className="h-14 w-14 mx-auto bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center shadow-md">
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate-900">Check Your Email</h2>
                  <p className="text-sm text-gray-400 max-w-xs mx-auto">
                    We've sent a reset code to <span className="font-medium text-slate-700">{sentEmail}</span>
                  </p>
                </div>
              </div>

              {/* Info Box */}
              <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Didn't receive the code?</p>
                  <p>Check your spam folder or request a new code.</p>
                </div>
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <Button
                  type="button"
                  className="w-full h-12 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-gray-900 font-semibold rounded-xl transition-all shadow-md hover:shadow-lg"
                  onClick={handleClose}
                >
                  Proceed to Reset Password
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-teal-600 hover:text-teal-700"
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
