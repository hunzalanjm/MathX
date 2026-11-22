"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, ArrowRight, LogOut, UserRound } from "lucide-react";
import { MathXLogo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Modules", href: "/#modules" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "Vision", href: "/#vision" },
  { label: "Contact", href: "/#footer" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
      setLogoutError(null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || isLoggingOut) return;
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      setLogoutError("We couldn't log you out. Check your connection and try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };
  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "Account";
  const displayEmail = user?.email || "";

  // Close mobile menu on route change or navigation
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300 backdrop-blur-md",
        scrolled
          ? "bg-white/90 dark:bg-slate-950/90 shadow-sm border-b border-slate-200/80 dark:border-slate-800/80"
          : "bg-white/60 dark:bg-slate-950/60 border-b border-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <MathXLogo size="md" />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2" aria-label="Main Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0577D1] dark:hover:text-brand-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />

          {authLoading ? <span role="status" aria-label="Loading account" className="h-8 w-8 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" /> : user ? <div className="relative">
            <button type="button" onClick={() => setAccountMenuOpen(!accountMenuOpen)} aria-expanded={accountMenuOpen} className="inline-flex max-w-56 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
              <UserRound className="h-4 w-4 shrink-0 text-[#0577D1]" /><span className="truncate">{displayName}</span>
            </button>
            {accountMenuOpen && <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900"><p className="truncate px-3 pt-2 text-sm font-medium text-slate-800 dark:text-slate-100">{displayName}</p><p className="truncate px-3 pb-2 pt-0.5 text-xs text-slate-500 dark:text-slate-400">{displayEmail}</p>{logoutError && <p role="alert" className="px-3 py-2 text-xs text-red-600 dark:text-red-400">{logoutError}</p>}<button type="button" disabled={isLoggingOut} onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:text-slate-200 dark:hover:bg-slate-800"><LogOut className="h-4 w-4" />{isLoggingOut ? "Logging out…" : "Log out"}</button></div>}
          </div> : <><Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0577D1] dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0577D1] hover:bg-[#0465b5] active:bg-[#045293] rounded-lg shadow-sm shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-150"
          >
            Sign up
            <ArrowRight className="w-3.5 h-3.5" />
          </Link></>}
        </div>

        {/* Mobile Hamburger & Theme Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            type="button"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 pt-2 pb-6 space-y-3 shadow-xl">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:text-[#0577D1] dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {authLoading ? <p role="status" className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">Loading account…</p> : user ? <><p className="px-3 pt-2 text-sm font-medium text-slate-700 dark:text-slate-200">{displayName}</p><p className="truncate px-3 pb-2 text-xs text-slate-500 dark:text-slate-400">{displayEmail}</p>{logoutError && <p role="alert" className="px-3 pb-2 text-xs text-red-600 dark:text-red-400">{logoutError}</p>}<button type="button" disabled={isLoggingOut} onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-sm text-slate-700 disabled:opacity-60 dark:border-slate-800 dark:text-slate-200"><LogOut className="h-4 w-4" />{isLoggingOut ? "Logging out…" : "Log out"}</button></> : <>
            <Link
              href="/login"
              onClick={closeMenu}
              className="w-full text-center py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              Log in
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-[#0577D1] hover:bg-[#0465b5] rounded-lg shadow-sm"
            >
              Sign up
              <ArrowRight className="w-4 h-4" />
            </Link></>}
          </div>
        </div>
      )}
    </header>
  );
}
