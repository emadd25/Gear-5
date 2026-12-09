import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, Trash2, UserPlus } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import { createClient, deleteLead, fetchLeads, updateLead } from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  formatTimestamp,
  LEAD_STATUSES,
  sanitizeExternalUrl,
  type LeadRecord,
  type LeadStatus,
} from '../../types/gear5';

export const AdminLeads: React.FC = () => {
  const { settings } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Leads CRM — Gear 5 Admin',
    description: 'Manage incoming beauty brand enquiries and discovery calls.',
  });

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [search, setSearch] = useState('');

  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [editForm, setEditForm] = useState<Partial<LeadRecord>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<LeadRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchLeads();
      setLeads(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load leads.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.brand.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.requestedService.toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, search]);

  const openLead = (lead: LeadRecord) => {
    setSelectedLead(lead);
    setEditForm({
      name: lead.name,
      email: lead.email,
      brand: lead.brand,
      website: lead.website,
      adSpend: lead.adSpend || '',
      requestedService: lead.requestedService,
      message: lead.message,
      status: lead.status,
      internalNotes: lead.internalNotes || '',
      followUpDate: lead.followUpDate || '',
      discoveryCallBooked: Boolean(lead.discoveryCallBooked),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setSaving(true);
    try {
      await updateLead(selectedLead.id, editForm);
      showToast('Lead record updated.', 'success');
      setSelectedLead(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update lead.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConvertToClient = async () => {
    if (!selectedLead) return;
    setSaving(true);
    try {
      await createClient({
        contactPerson: editForm.name || selectedLead.name,
        businessEmail: editForm.email || selectedLead.email,
        companyName: editForm.brand || selectedLead.brand,
        website: editForm.website || selectedLead.website,
        servicesPurchased: [editForm.requestedService || selectedLead.requestedService],
        status: 'Active',
        startDate: new Date().toISOString().slice(0, 10),
        contractEndDate: '',
        monthlyRetainerCents: 0,
        currency: settings.defaultCurrency || 'USD',
        internalNotes: editForm.internalNotes || '',
        leadId: selectedLead.id,
      });
      await updateLead(selectedLead.id, { status: 'Won' });
      showToast(`Converted ${selectedLead.brand} into an active Client record.`, 'success');
      setSelectedLead(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to convert lead.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteLead(deleteTarget.id, deleteTarget.brand);
      showToast(`Deleted lead for ${deleteTarget.brand}.`, 'success');
      if (selectedLead?.id === deleteTarget.id) setSelectedLead(null);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete lead.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Leads CRM">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...LEAD_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#F5C400] text-[#101010] border-[#F5C400]'
                  : 'bg-[#191919] text-[#A4A4A4] border-[#282828] hover:text-[#F5F3ED]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#A4A4A4] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, contact, email..."
            className="w-full bg-[#191919] border border-[#282828] pl-9 pr-3 py-2 text-xs text-[#F5F3ED] placeholder-[#666] focus:border-[#F5C400] focus:outline-none"
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-[#191919] border border-[#282828]">
        {loading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#101010] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-medium text-[#F5F3ED]">No matching leads found.</p>
            <p className="text-xs text-[#A4A4A4]">
              Incoming enquiries submitted via the public Contact form will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#282828] text-[#A4A4A4]">
                  <th className="py-3 px-4 font-medium">Brand</th>
                  <th className="py-3 px-4 font-medium">Contact</th>
                  <th className="py-3 px-4 font-medium">Service</th>
                  <th className="py-3 px-4 font-medium">Ad Spend</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Call Booked</th>
                  <th className="py-3 px-4 font-medium text-right">Created</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#202020]">
                    <td className="py-3 px-4 font-semibold text-[#F5F3ED]">{lead.brand}</td>
                    <td className="py-3 px-4 text-[#A4A4A4]">
                      <div>{lead.name}</div>
                      <div className="text-[11px]">{lead.email}</div>
                    </td>
                    <td className="py-3 px-4 text-[#F5F3ED]">{lead.requestedService}</td>
                    <td className="py-3 px-4 text-[#A4A4A4]">{lead.adSpend || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          lead.status === 'Won'
                            ? 'text-emerald-400 font-medium'
                            : lead.status === 'Lost'
                              ? 'text-red-400'
                              : 'text-[#F5C400] font-medium'
                        }
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#A4A4A4]">
                      {lead.discoveryCallBooked ? 'Yes' : 'No'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#A4A4A4]">
                      {formatTimestamp(lead.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openLead(lead)}
                          className="px-2.5 py-1 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] hover:text-[#F5C400] cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(lead)}
                          className="p-1.5 text-[#A4A4A4] hover:text-red-400 cursor-pointer"
                          aria-label={`Delete ${lead.brand}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Inspector / Edit Modal */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#282828] pb-4">
              <div>
                <p className="text-xs text-[#F5C400]">Lead Record</p>
                <h2 className="text-xl font-bold text-[#F5F3ED]">{selectedLead.brand}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleConvertToClient()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#F5C400] text-[#F5C400] text-xs font-medium hover:bg-[#F5C400] hover:text-[#101010] transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Convert to Client</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  className="px-3 py-1.5 border border-[#282828] text-xs text-[#A4A4A4] hover:text-[#F5F3ED] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Contact Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Work Email</label>
                <input
                  type="email"
                  required
                  value={editForm.email || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Brand</label>
                <input
                  type="text"
                  required
                  value={editForm.brand || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, brand: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4] flex items-center justify-between">
                  <span>Website</span>
                  {sanitizeExternalUrl(editForm.website) && (
                    <a
                      href={sanitizeExternalUrl(editForm.website)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F5C400] inline-flex items-center gap-1"
                    >
                      <span>Visit</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </label>
                <input
                  type="text"
                  required
                  value={editForm.website || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, website: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Lead Status</label>
                <select
                  value={editForm.status || 'New'}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, status: e.target.value as LeadStatus }))
                  }
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Follow-Up Date</label>
                <input
                  type="date"
                  value={editForm.followUpDate || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, followUpDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Requested Service</label>
                <input
                  type="text"
                  value={editForm.requestedService || ''}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, requestedService: e.target.value }))
                  }
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Ad Spend</label>
                <input
                  type="text"
                  value={editForm.adSpend || ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, adSpend: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#F5F3ED] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editForm.discoveryCallBooked)}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, discoveryCallBooked: e.target.checked }))
                }
                className="accent-[#F5C400] w-4 h-4"
              />
              <span>Discovery call booked</span>
            </label>

            <div className="space-y-1.5 text-xs">
              <label className="text-[#A4A4A4]">Enquiry Message</label>
              <textarea
                rows={3}
                value={editForm.message || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, message: e.target.value }))}
                className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-[#A4A4A4]">Internal Notes</label>
              <textarea
                rows={4}
                value={editForm.internalNotes || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, internalNotes: e.target.value }))}
                placeholder="Strategy observations, call notes, objections..."
                className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#282828]">
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 border border-[#282828] text-xs text-[#F5F3ED] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Lead Record"
        description={`Are you sure you want to permanently delete the enquiry from ${deleteTarget?.brand || 'this brand'}?`}
        confirmLabel="Delete Lead"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
