import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, ShieldCheck, Mail, Lock } from "lucide-react";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
  onSubmit: (data: any) => void;
  isLoading: boolean;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
}

export function LoginDialog({
  open,
  onOpenChange,
  form,
  onSubmit,
  isLoading,
  showPassword,
  setShowPassword
}: LoginDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-0 border-none bg-white overflow-hidden">
        <div className="bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] h-1" />
        
        <div className="px-8 py-10">
          <div className="mb-8 text-center space-y-3">
            <div className="h-14 w-14 mx-auto bg-[#2EC4B6]/10 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 text-[#2EC4B6]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-gray-900">Welcome Back</h2>
              <p className="text-sm text-gray-500">Sign in to your portal</p>
            </div>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-medium text-gray-700">Email</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input 
                          placeholder="you@institution.edu.et" 
                          type="email" 
                          disabled={isLoading} 
                          {...field} 
                          className="h-12 pl-12 rounded-xl border-gray-200 focus:ring-2 focus:ring-[#2EC4B6] focus:border-[#2EC4B6]" 
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-medium text-gray-700">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          placeholder="Enter your password"
                          type={showPassword ? "text" : "password"}
                          disabled={isLoading}
                          {...field}
                          className="h-12 pl-12 pr-12 rounded-xl border-gray-200 focus:ring-2 focus:ring-[#2EC4B6] focus:border-[#2EC4B6]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500" />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white font-semibold" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Having trouble signing in? Contact your system administrator.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}