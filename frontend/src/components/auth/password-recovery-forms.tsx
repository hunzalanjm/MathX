"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0577D1] focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-600 dark:focus:ring-brand-950/60";
const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300";
const errorClass = "flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400";

export function ForgotPasswordForm({ invalidLink = false }: { invalidLink?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Password recovery is unavailable until Supabase is configured.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (recoveryError) throw recoveryError;
      // Use the same response for known and unknown addresses to avoid account enumeration.
      setSent(true);
    } catch {
      setError("We couldn't send a recovery email right now. Please try again shortly.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {invalidLink && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">That password reset link is invalid or expired. Request a new one below.</p>}
      {sent ? (
        <div role="status" className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <p>If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.</p>
          <Link href="/login" className="inline-flex font-semibold text-[#0577D1] hover:underline dark:text-brand-400">Return to Login</Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="recovery-email" className={labelClass}>Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-slate-400" />
                <input id="recovery-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className={`${inputClass} pl-10`} />
              </div>
            </div>
            {error && <p role="alert" className={errorClass}><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
            <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0577D1] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#0577D1]/20 transition-all hover:bg-[#0465b5] disabled:opacity-70">
              {isSubmitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Send Reset Link"}
            </button>
          </form>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">Remember your password? <Link href="/login" className="font-semibold text-[#0577D1] hover:underline dark:text-brand-400">Login</Link></p>
        </>
      )}
    </div>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setIsChecking(false);
      return;
    }
    supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!mounted) return;
      setHasSession(!userError && Boolean(data.user));
      setIsChecking(false);
    }).catch(() => {
      if (mounted) setIsChecking(false);
    });
    return () => { mounted = false; };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError(null);
    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !hasSession) {
      setError("Your reset link is invalid or expired. Request a new one.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setSuccess(true);
      router.refresh();
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Unable to update your password.";
      setError(/password.*(short|weak)|weak.*password/i.test(message)
        ? "Choose a stronger password that meets your Supabase password policy."
        : "We couldn't update your password. The reset link may have expired; request a new one and try again.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (isChecking) return <p role="status" className="text-center text-sm text-slate-500 dark:text-slate-400">Checking your reset link…</p>;
  if (success) return <div role="status" className="space-y-4 text-center"><p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">Your password has been updated. You can continue using MathX.</p><Link href="/" className="inline-flex font-semibold text-[#0577D1] hover:underline dark:text-brand-400">Return to MathX</Link></div>;
  if (!hasSession) return <div className="space-y-4 text-center"><p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">This reset link is invalid or expired. Request a new link to continue.</p><Link href="/forgot-password" className="inline-flex font-semibold text-[#0577D1] hover:underline dark:text-brand-400">Request another link</Link></div>;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="new-password" className={labelClass}>New Password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-slate-400" />
          <input id="new-password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className={`${inputClass} pl-10 pr-11`} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm-new-password" className={labelClass}>Confirm New Password</label>
        <div className="relative">
          <ShieldCheck className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-slate-400" />
          <input id="confirm-new-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" className={`${inputClass} pl-10 pr-11`} />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" aria-label={showConfirmPassword ? "Hide password" : "Show password"}>{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
      </div>
      {error && <p role="alert" className={errorClass}><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
      <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0577D1] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#0577D1]/20 transition-all hover:bg-[#0465b5] disabled:opacity-70">
        {isSubmitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Update Password"}
      </button>
    </form>
  );
}
