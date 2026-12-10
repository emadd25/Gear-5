import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useToast } from '../ui/ToastProvider';

export const AdminGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, isAdmin, isCheckingAdmin, authError, signInWithGoogle, signOutUser } =
    useAuth();
  const { showToast } = useToast();

  if (!authReady || isCheckingAdmin) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-surface border border-hairline p-8 space-y-4 text-center">
          <div className="w-8 h-8 border-2 border-accent-border border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted">Verifying Gear 5 administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-surface border border-hairline p-8 sm:p-10 space-y-7">
          <div className="flex items-start justify-between gap-4">
            <div className="w-10 h-10 bg-gold/15 border border-accent-border/40 flex items-center justify-center">
              <Lock className="w-5 h-5 text-accent-text" />
            </div>
            <ThemeToggle compact />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
              Gear 5 Internal Console
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Administrator Sign In
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              Private business management workspace. Access is restricted to verified Gear 5 administrators; public registration is disabled.
            </p>
          </div>

          {authError && (
            <div className="border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 px-5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors cursor-pointer"
          >
            Continue with Google
          </button>

          <div className="pt-4 border-t border-hairline flex items-center justify-between text-xs text-muted">
            <span>Protected by Firebase Auth &amp; Security Rules</span>
            <Link to="/" className="hover:text-ink underline underline-offset-4">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center px-6">
        <div className="w-full max-w-lg bg-surface border border-hairline p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-ink">Administrator Access Required</h1>
              <p className="text-sm text-muted leading-relaxed">
                You are signed in as <span className="text-ink font-medium">{user.email}</span>, which is not currently listed as an authorized Gear 5 administrator.
              </p>
            </div>
          </div>

          <div className="bg-canvas border border-hairline p-4 space-y-2 text-xs">
            <p className="text-muted">Your Firebase User ID (share with the agency owner to request access):</p>
            <div className="flex items-center justify-between gap-3 font-mono text-ink">
              <span className="truncate">{user.uid}</span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(user.uid);
                  showToast('Copied User ID to clipboard.', 'success');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-hairline hover:border-accent-border text-accent-text shrink-0 cursor-pointer"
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
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link to="/" className="text-sm text-muted hover:text-ink underline underline-offset-4">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
