import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, Lock, Eye, EyeOff, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { resetPassword } from "@/core/api/user";

const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email"),
  code: z.string().length(6, "Code must be 6 digits"),
  new_password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string().min(8, "Password must be at least 8 characters"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onSuccess: () => void;
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  email,
  onSuccess,
}: ResetPasswordDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: email,
      code: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    try {
      await resetPassword({
        email: data.email,
        code: data.code,
        new_password: data.new_password,
      });
      setResetSuccess(true);
      toast.success("Password reset successfully! You can now login.");
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.error || "Failed to reset password";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setResetSuccess(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md rounded-2xl p-0 border-none bg-white overflow-hidden shadow-2xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
          {!resetSuccess ? (
            <>
              {/* Icon and Title */}
              <div className="mb-8 text-center space-y-3">
                <div className="h-14 w-14 mx-auto bg-gradient-to-br from-teal-100 to-emerald-100 rounded-2xl flex items-center justify-center shadow-md">
                  <Lock className="h-7 w-7 text-teal-600" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-slate-900">Create New Password</h2>
                  <p className="text-sm text-slate-500">Enter the reset code from your email</p>
                </div>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  {/* OTP Code Field */}
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-slate-700">Reset Code</FormLabel>
                        <FormControl>
                          <div className="flex justify-center">
                            <InputOTP
                              maxLength={6}
                              {...field}
                              disabled={isLoading}
                            >
                              <InputOTPGroup>
                                <InputOTPSlot index={0} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                                <InputOTPSlot index={1} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                                <InputOTPSlot index={2} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                                <InputOTPSlot index={3} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                                <InputOTPSlot index={4} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                                <InputOTPSlot index={5} className="w-10 h-12 rounded-lg border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 text-lg font-semibold" />
                              </InputOTPGroup>
                            </InputOTP>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 font-medium text-center" />
                      </FormItem>
                    )}
                  />

                  {/* New Password Field */}
                  <FormField
                    control={form.control}
                    name="new_password"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-slate-700">New Password</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                            <Input
                              placeholder="At least 8 characters"
                              type={showPassword ? "text" : "password"}
                              disabled={isLoading}
                              {...field}
                              className="h-12 pl-12 pr-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all placeholder:text-slate-400 text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                              disabled={isLoading}
                            >
                              {showPassword ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Confirm Password Field */}
                  <FormField
                    control={form.control}
                    name="confirm_password"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-slate-700">Confirm Password</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                            <Input
                              placeholder="Confirm your password"
                              type={showConfirmPassword ? "text" : "password"}
                              disabled={isLoading}
                              {...field}
                              className="h-12 pl-12 pr-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all placeholder:text-slate-400 text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                              disabled={isLoading}
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Warning Box */}
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 flex gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <p>Make sure your password is at least 8 characters and contains a mix of letters and numbers.</p>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? "Resetting..." : "Reset Password"}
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
                    Cancel
                  </Button>
                </form>
              </Form>
            </>
          ) : (
            <>
              {/* Success Message */}
              <div className="mb-8 text-center space-y-3">
                <div className="h-14 w-14 mx-auto bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center shadow-md animate-pulse">
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate-900">Password Reset Complete!</h2>
                  <p className="text-sm text-slate-500">You can now login with your new password.</p>
                </div>
              </div>

              <p className="text-center text-sm text-slate-600 mb-6">Redirecting to login...</p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
