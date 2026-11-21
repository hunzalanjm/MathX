"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle, Info, HelpCircle } from "lucide-react";
import { GoogleButton } from "./google-button";

interface FormErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<string | null>(null);
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = "Email address is required.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = "Please enter a valid email address.";
      }
    }

    // Validate password
    if (!password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitFeedback(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate clean frontend submission feedback without fake auth or redirect
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitFeedback(
        `Frontend Preview: Form validation succeeded for ${email}. Backend authentication services will be connected in a future release.`
      );
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Continue with Google */}
      <GoogleButton label="Continue with Google" />

      {/* Divider */}
      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
        <span className="bg-white dark:bg-slate-900 px-3 text-xs font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 absolute">
          or sign in with email
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="name@example.com"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-colors focus:outline-none focus:ring-2 ${
                errors.email
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200 dark:focus:ring-red-950"
                  : "border-slate-200 dark:border-slate-800 focus:border-[#0577D1] focus:ring-brand-100 dark:focus:ring-brand-950/60"
              }`}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>
          {errors.email && (
            <p
              id="email-error"
              className="flex items-center gap-1.5 text-xs text-red-500 dark:text-red-400 mt-1"
            >
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setForgotPasswordNotice(!forgotPasswordNotice)}
              className="text-xs font-medium text-[#0577D1] dark:text-brand-400 hover:underline focus:outline-none"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="••••••••"
              className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-colors focus:outline-none focus:ring-2 ${
                errors.password
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200 dark:focus:ring-red-950"
                  : "border-slate-200 dark:border-slate-800 focus:border-[#0577D1] focus:ring-brand-100 dark:focus:ring-brand-950/60"
              }`}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p
              id="password-error"
              className="flex items-center gap-1.5 text-xs text-red-500 dark:text-red-400 mt-1"
            >
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        {/* Forgot password preview modal / notice */}
        {forgotPasswordNotice && (
          <div
            role="status"
            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start justify-between gap-2"
          >
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#0577D1] flex-shrink-0 mt-0.5" />
              <span>
                Password recovery is a frontend preview element. Secure email reset links will be activated in a subsequent milestone.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setForgotPasswordNotice(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Dismiss notice"
            >
              ✕
            </button>
          </div>
        )}

        {/* Remember Me Checkbox */}
        <div className="flex items-center pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-[#0577D1] focus:ring-[#0577D1] accent-[#0577D1]"
            />
            <span>Remember this device</span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#0577D1] hover:bg-[#0465b5] active:bg-[#045293] disabled:opacity-70 transition-all duration-200 shadow-md shadow-[#0577D1]/20 hover:shadow-lg hover:shadow-[#0577D1]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0577D1] flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <span>Log In</span>
          )}
        </button>

        {/* Submission Feedback Banner */}
        {submitFeedback && (
          <div
            role="alert"
            className="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{submitFeedback}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                Authentication infrastructure, token generation, and account profiles are scheduled for the next development phase.
              </p>
            </div>
          </div>
        )}
      </form>

      {/* Switch to Signup Link */}
      <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#0577D1] dark:text-brand-400 hover:underline"
        >
          Sign up for MathX
        </Link>
      </div>
    </div>
  );
}
