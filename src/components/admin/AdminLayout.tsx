import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Briefcase,
  CreditCard,
  ExternalLink,
  FileEdit,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ui/ThemeToggle';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/leads', label: 'Leads CRM', icon: Inbox },
  { to: '/admin/clients', label: 'Clients', icon: Users },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/payments', label: 'Payments & Invoices', icon: CreditCard },
  { to: '/admin/portfolio', label: 'Portfolio', icon: Briefcase },
  { to: '/admin/content', label: 'Site Content', icon: FileEdit },
  { to: '/admin/settings', label: 'Settings & Access', icon: Settings },
];

export const AdminLayout: React.FC<{
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, actions, children }) => {
  const { user, adminProfile, signOutUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentNav = ADMIN_NAV.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-subtle transition-colors duration-300">
      <div className="h-16 px-6 flex items-center justify-between border-b border-subtle">
        <Link to="/admin" className="text-base font-extrabold tracking-tight text-ink">
          GEAR 5 <span className="text-accent-text font-mono text-xs ml-1">ADMIN</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-muted hover:text-ink cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-gold text-obsidian font-semibold'
                    : 'text-muted hover:bg-hover-row hover:text-ink'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-subtle space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-muted">Theme</span>
          <ThemeToggle compact />
        </div>
        <div className="px-2 space-y-0.5">
          <p className="text-xs font-semibold text-ink truncate">
            {adminProfile?.name || user?.displayName || 'Administrator'}
          </p>
          <p className="text-xs text-muted truncate">{user?.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-hairline text-xs text-ink hover:border-accent-border transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-hairline text-xs text-muted hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex transition-colors duration-300">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-canvas/95 backdrop-blur-md border-b border-subtle px-6 flex items-center justify-between gap-4 transition-colors duration-300">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-hairline text-ink cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-muted hidden sm:inline">Gear 5</span>
              <span className="text-muted hidden sm:inline">/</span>
              <h1 className="font-bold text-ink truncate">
                {title || currentNav?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">{children}</main>
      </div>
    </div>
  );
};
