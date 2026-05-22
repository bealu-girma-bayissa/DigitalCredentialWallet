import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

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
      <DialogContent className="max-w-md rounded-2xl p-0 border border-[#E2DDD4] bg-[#F7F5F0] overflow-hidden shadow-2xl">
        {/* Header Accent */}
        <div className="bg-gradient-to-r from-[#009A44] via-[#D4A953] to-[#0056D2] h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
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
              <h2 className="text-2xl font-bold text-[#1A2820]">Welcome Back</h2>
              <p className="text-sm text-[#4A5351]">Sign in to your National Trust account</p>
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
                    <FormLabel className="text-sm font-bold text-[#1A2820]">Official Email Address</FormLabel>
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

              {/* Password Field */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-sm font-bold text-[#1A2820]">Password</FormLabel>
                      <button
                        type="button"
                        onClick={onForgotPassword}
                        className="text-xs text-[#D4A953] hover:text-[#C49A45] font-bold transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <FormControl>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                        <Input
                          placeholder="Enter your secure password"
                          type={showPassword ? "text" : "password"}
                          disabled={isLoading}
                          {...field}
                          className="h-12 pl-12 pr-12 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#4A5351] transition-colors disabled:opacity-50"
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
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  className="w-4 h-4 rounded border-[#D6CFC4] text-[#D4A953] focus:ring-[#D4A953] cursor-pointer"
                />
                <label htmlFor="remember" className="text-sm font-medium text-[#4A5351] cursor-pointer select-none">
                  Keep me signed in on this device
                </label>
              </div>

              {/* Sign In Button */}
              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 mt-6" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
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
              <div className="w-full border-t border-[#E2DDD4]"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-[#F7F5F0] text-[#9CA3AF] font-medium">Secure Verification Portal</span>
            </div>
          </div>

          {/* Help Text */}
          <p className="text-center text-sm text-[#4A5351]">
            Having trouble? <span className="text-[#D4A953] font-bold cursor-pointer hover:text-[#C49A45] transition-colors">Contact System Support</span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}