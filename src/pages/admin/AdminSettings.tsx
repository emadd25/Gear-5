import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/ToastProvider';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import {
  addAdminUser,
  fetchAdmins,
  removeAdminUser,
  saveAgencySettings,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  CURRENCIES,
  VALIDATION,
  type AdminUser,
  type AgencySettings,
  type CurrencyCode,
} from '../../types/gear5';

export const AdminSettings: React.FC = () => {
  const { settings, refreshSiteData } = useSiteData();
  const { user } = useAuth();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Settings & Access — Gear 5 Admin',
    description: 'Configure agency settings, Calendly booking URL, and authorized administrators.',
  });

  const [form, setForm] = useState<AgencySettings>(settings);
  const [saving, setSaving] = useState(false);

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [newAdmin, setNewAdmin] = useState({ uid: '', email: '', name: '' });
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<AdminUser | null>(null);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const loadAdmins = useCallback(async () => {
    setLoadingAdmins(true);
    try {
      const list = await fetchAdmins();
      setAdmins(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load admin list.', 'error');
    } finally {
      setLoadingAdmins(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!VALIDATION.EMAIL_REGEX.test(form.contactEmail.trim())) {
      showToast('Please enter a valid contact email.', 'error');
      return;
    }
    if (form.calendlyUrl && form.calendlyUrl.trim()) {
      try {
        const parsed = new URL(form.calendlyUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        showToast('Booking URL must start with https:// or http://', 'error');
        return;
      }
    }

    setSaving(true);
    try {
      await saveAgencySettings(form);
      await refreshSiteData();
      showToast('Agency settings updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!VALIDATION.ID_REGEX.test(newAdmin.uid.trim())) {
      showToast('Invalid Firebase User ID format.', 'error');
      return;
    }
    if (!VALIDATION.EMAIL_REGEX.test(newAdmin.email.trim())) {
      showToast('Please enter a valid Google account email.', 'error');
      return;
    }
    setAddingAdmin(true);
    try {
      await addAdminUser(newAdmin.uid.trim(), newAdmin.email.trim(), newAdmin.name.trim());
      setNewAdmin({ uid: '', email: '', name: '' });
      showToast('Administrator access granted.', 'success');
      await loadAdmins();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to authorize administrator.', 'error');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await removeAdminUser(revokeTarget.id, revokeTarget.email);
      showToast(`Revoked admin access for ${revokeTarget.email}.`, 'success');
      setRevokeTarget(null);
      await loadAdmins();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to revoke admin.', 'error');
    } finally {
      setRevoking(false);
    }
  };

  return (
    <AdminLayout title="Agency Settings & Admin Access">
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-6 text-xs"
      >
        <h2 className="text-lg font-bold text-[#F5F3ED] border-b border-[#282828] pb-3">
          Agency Identity &amp; Discovery Call Booking Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Agency Name *</label>
            <input
              type="text"
              required
              value={form.agencyName}
              onChange={(e) => setForm((f) => ({ ...f, agencyName: e.target.value }))}
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Logo Wordmark Text</label>
            <input
              type="text"
              value={form.logoText || ''}
              onChange={(e) => setForm((f) => ({ ...f, logoText: e.target.value }))}
              placeholder="GEAR 5"
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Logo Image URL (Optional — overrides wordmark)</label>
            <input
              type="url"
              value={form.logoImageUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, logoImageUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Default Currency</label>
            <select
              value={form.defaultCurrency}
              onChange={(e) =>
                setForm((f) => ({ ...f, defaultCurrency: e.target.value as CurrencyCode }))
              }
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Public Contact Email *</label>
            <input
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Phone Number (Optional)</label>
            <input
              type="text"
              value={form.phoneNumber || ''}
              onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
              placeholder="+1 (555) 000-0000"
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[#F5C400] font-medium">
              Calendly / Discovery Call Booking URL (Optional)
            </label>
            <input
              type="url"
              value={form.calendlyUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, calendlyUrl: e.target.value }))}
              placeholder="https://calendly.com/your-handle/discovery-call"
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
            <p className="text-[11px] text-[#A4A4A4]">
              All &ldquo;Book a Discovery Call&rdquo; buttons automatically link here when configured. When left blank, visitors are guided to the configurable fallback contact experience.
            </p>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[#A4A4A4]">Fallback Booking Message (Shown when no scheduling URL is set)</label>
            <input
              type="text"
              value={form.fallbackBookingNote || ''}
              onChange={(e) => setForm((f) => ({ ...f, fallbackBookingNote: e.target.value }))}
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
              placeholder="https://instagram.com/..."
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, linkedinUrl: e.target.value }))}
              placeholder="https://linkedin.com/company/..."
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">TikTok URL</label>
            <input
              type="url"
              value={form.tiktokUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, tiktokUrl: e.target.value }))}
              placeholder="https://tiktok.com/@..."
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A4A4A4]">X (Twitter) URL</label>
            <input
              type="url"
              value={form.xUrl || ''}
              onChange={(e) => setForm((f) => ({ ...f, xUrl: e.target.value }))}
              placeholder="https://x.com/..."
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[#A4A4A4]">Business Information</label>
            <textarea
              rows={3}
              value={form.businessInfo || ''}
              onChange={(e) => setForm((f) => ({ ...f, businessInfo: e.target.value }))}
              className="w-full bg-[#101010] border border-[#282828] px-3 py-2.5 text-sm text-[#F5F3ED]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#282828] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Agency Settings'}</span>
          </button>
        </div>
      </form>

      {/* Authorized Administrators */}
      <div className="bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-6 text-xs">
        <div className="flex items-center gap-2 border-b border-[#282828] pb-3">
          <ShieldCheck className="w-4 h-4 text-[#F5C400]" />
          <h2 className="text-lg font-bold text-[#F5F3ED]">Authorized Administrators</h2>
        </div>

        {loadingAdmins ? (
          <div className="h-24 bg-[#101010] animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#282828] text-[#A4A4A4]">
                  <th className="py-2.5 pr-4 font-medium">Name</th>
                  <th className="py-2.5 pr-4 font-medium">Email</th>
                  <th className="py-2.5 pr-4 font-medium">Role</th>
                  <th className="py-2.5 pr-4 font-medium">Firebase UID</th>
                  <th className="py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {admins.map((adm) => (
                  <tr key={adm.id}>
                    <td className="py-3 pr-4 font-medium text-[#F5F3ED]">{adm.name}</td>
                    <td className="py-3 pr-4 text-[#A4A4A4]">{adm.email}</td>
                    <td className="py-3 pr-4 text-[#F5C400] uppercase">{adm.role}</td>
                    <td className="py-3 pr-4 font-mono text-[#A4A4A4]">{adm.uid}</td>
                    <td className="py-3 text-right">
                      {adm.uid !== user?.uid && (
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(adm)}
                          className="p-1.5 text-[#A4A4A4] hover:text-red-400 cursor-pointer"
                          aria-label={`Revoke ${adm.email}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form onSubmit={handleAddAdmin} className="pt-4 border-t border-[#282828] space-y-4">
          <p className="text-[#F5F3ED] font-semibold">Authorize Additional Administrator</p>
          <p className="text-[#A4A4A4]">
            Have the teammate sign in once at <span className="font-mono text-[#F5F3ED]">/admin</span> with Google to copy their Firebase User ID, then authorize them below.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Firebase User UID"
              value={newAdmin.uid}
              onChange={(e) => setNewAdmin((a) => ({ ...a, uid: e.target.value }))}
              className="bg-[#101010] border border-[#282828] px-3 py-2 text-xs font-mono text-[#F5F3ED]"
            />
            <input
              type="email"
              required
              placeholder="Google Email"
              value={newAdmin.email}
              onChange={(e) => setNewAdmin((a) => ({ ...a, email: e.target.value }))}
              className="bg-[#101010] border border-[#282828] px-3 py-2 text-xs text-[#F5F3ED]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newAdmin.name}
                onChange={(e) => setNewAdmin((a) => ({ ...a, name: e.target.value }))}
                className="flex-1 bg-[#101010] border border-[#282828] px-3 py-2 text-xs text-[#F5F3ED]"
              />
              <button
                type="submit"
                disabled={addingAdmin}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5C400] text-[#101010] font-semibold hover:bg-[#FFCF1A] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Grant</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        title="Revoke Administrator Access"
        description={`Remove administrator access for ${revokeTarget?.email || 'this user'}?`}
        confirmLabel="Revoke Access"
        busy={revoking}
        onConfirm={() => void handleRevoke()}
        onCancel={() => setRevokeTarget(null)}
      />
    </AdminLayout>
  );
};
