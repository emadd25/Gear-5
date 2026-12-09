import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/ToastProvider';

export const AdminGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, isAdmin, isCheckingAdmin, authError, signInWithGoogle, signOutUser } =
    useAuth();
  const { showToast } = useToast();

  if (!authReady || isCheckingAdmin) {
    return (
      <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-[#191919] border border-[#282828] p-8 space-y-4 text-center">
          <div className="w-8 h-8 border-2 border-[#F5C400] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#A4A4A4]">Verifying Gear 5 administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-[#191919] border border-[#282828] p-8 sm:p-10 space-y-7">
          <div className="space-y-2">
            <div className="w-10 h-10 bg-[#F5C400]/10 border border-[#F5C400]/40 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5 text-[#F5C400]" />
            </div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
              Gear 5 Internal Console
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#F5F3ED]">
              Administrator Sign In
            </h1>
            <p className="text-sm text-[#A4A4A4] leading-relaxed">
              Private business management workspace. Access is restricted to verified Gear 5 administrators; public registration is disabled.
            </p>
          </div>

          {authError && (
            <div className="border border-red-500/40 bg-red-950/30 p-3.5 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 px-5 bg-[#F5C400] text-[#101010] text-sm font-semibold hover:bg-[#FFCF1A] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>

          <div className="pt-4 border-t border-[#282828] flex items-center justify-between text-xs text-[#A4A4A4]">
            <span>Protected by Firebase Auth &amp; Security Rules</span>
            <Link to="/" className="hover:text-[#F5F3ED] underline underline-offset-4">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center px-6">
        <div className="w-full max-w-lg bg-[#191919] border border-[#282828] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#F5F3ED]">Administrator Access Required</h1>
              <p className="text-sm text-[#A4A4A4] leading-relaxed">
                You are signed in as <span className="text-[#F5F3ED]">{user.email}</span>, which is not currently listed as an authorized Gear 5 administrator.
              </p>
            </div>
          </div>

          <div className="bg-[#101010] border border-[#282828] p-4 space-y-2 text-xs">
            <p className="text-[#A4A4A4]">Your Firebase User ID (share with the agency owner to request access):</p>
            <div className="flex items-center justify-between gap-3 font-mono text-[#F5F3ED]">
              <span className="truncate">{user.uid}</span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(user.uid);
                  showToast('Copied User ID to clipboard.', 'success');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#282828] hover:border-[#F5C400] text-[#F5C400] shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F5C400] text-[#101010] text-sm font-semibold hover:bg-[#FFCF1A] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link to="/" className="text-sm text-[#A4A4A4] hover:text-[#F5F3ED] underline underline-offset-4">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
