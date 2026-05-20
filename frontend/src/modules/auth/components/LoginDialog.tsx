import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Mail, Lock, ShieldCheck } from "lucide-react";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
  onSubmit: (data: any) => void;
  isLoading: boolean;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  onForgotPassword?: () => void;
}

export function LoginDialog({
  open,
  onOpenChange,
  form,
  onSubmit,
  isLoading,
  showPassword,
  setShowPassword,
  onForgotPassword
}: LoginDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-0 border-none bg-white overflow-hidden shadow-2xl">
        {/* Header Accent */}
        <div className="bg-[#0056D2] h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
          {/* Icon and Title */}
          <div className="mb-8 text-center space-y-3">
            <div className="h-14 w-14 mx-auto bg-[#F8F9FA] rounded-2xl flex items-center justify-center shadow-md border border-gray-200">
              <ShieldCheck className="h-7 w-7 text-[#0056D2]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#333333]">Welcome Back</h2>
              <p className="text-sm text-[#666666]">Sign in to your account</p>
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
                    <FormLabel className="text-sm font-semibold text-[#333333]">Email Address</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#999999] group-focus-within:text-[#0056D2] transition-colors" />
                        <Input 
                          placeholder="you@institution.edu.et" 
                          type="email" 
                          disabled={isLoading} 
                          {...field} 
                          className="h-12 pl-12 pr-4 rounded-xl border-gray-200 bg-[#F8F9FA] focus:bg-white focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all placeholder:text-[#999999] text-[#333333]" 
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 font-medium" />
                  </FormItem>
                )}
              />

              {/* Password Field */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-sm font-semibold text-[#333333]">Password</FormLabel>
                      <button
                        type="button"
                        onClick={onForgotPassword}
                        className="text-xs text-[#0056D2] hover:text-[#0044A8] font-medium transition-colors"
                      >
                        Forgot?
                      </button>
                    </div>
                    <FormControl>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#999999] group-focus-within:text-[#0056D2] transition-colors" />
                        <Input
                          placeholder="Enter your password"
                          type={showPassword ? "text" : "password"}
                          disabled={isLoading}
                          {...field}
                          className="h-12 pl-12 pr-12 rounded-xl border-gray-200 bg-[#F8F9FA] focus:bg-white focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all placeholder:text-[#999999] text-[#333333]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#666666] transition-colors disabled:opacity-50"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 font-medium" />
                  </FormItem>
                )}
              />

              {/* Remember Me */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="w-4 h-4 rounded border-gray-300 text-[#0056D2] focus:ring-[#0056D2] cursor-pointer"
                />
                <label htmlFor="remember" className="text-sm text-[#666666] cursor-pointer">
                  Keep me signed in
                </label>
              </div>

              {/* Sign In Button */}
              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl bg-[#0056D2] hover:bg-[#0044A8] text-gray-900 font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 mt-6" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-[#999999]">or</span>
            </div>
          </div>

          {/* Help Text */}
          <p className="text-center text-sm text-[#666666]">
            Having trouble? <span className="text-[#0056D2] font-medium cursor-pointer hover:text-[#0044A8] transition-colors">Contact support</span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}