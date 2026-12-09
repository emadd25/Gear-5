import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import {
  createClient,
  deleteClient,
  fetchClients,
  fetchPayments,
  fetchProjects,
  updateClient,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  centsToMajorInput,
  CLIENT_STATUSES,
  CURRENCIES,
  formatCurrency,
  majorToCents,
  VALIDATION,
  type ClientRecord,
  type ClientStatus,
  type CurrencyCode,
  type PaymentRecord,
  type ProjectRecord,
} from '../../types/gear5';

export const AdminClients: React.FC = () => {
  const { settings, services } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Clients — Gear 5 Admin',
    description: 'Manage Gear 5 beauty brand clients, contracts, and retainers.',
  });

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | ClientStatus>('All');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientRecord | null>(null);
  const [detailClient, setDetailClient] = useState<ClientRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ClientRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    businessEmail: '',
    website: '',
    servicesPurchased: [] as string[],
    status: 'Active' as ClientStatus,
    startDate: '',
    contractEndDate: '',
    retainerInput: '0',
    currency: (settings.defaultCurrency || 'USD') as CurrencyCode,
    internalNotes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, pr, pay] = await Promise.all([fetchClients(), fetchProjects(), fetchPayments()]);
      setClients(c);
      setProjects(pr);
      setPayments(pay);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load clients.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.companyName.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.businessEmail.toLowerCase().includes(q)
      );
    });
  }, [clients, statusFilter, search]);

  const openNew = () => {
    setEditing(null);
    setForm({
      companyName: '',
      contactPerson: '',
      businessEmail: '',
      website: '',
      servicesPurchased: [],
      status: 'Active',
      startDate: new Date().toISOString().slice(0, 10),
      contractEndDate: '',
      retainerInput: '0',
      currency: settings.defaultCurrency || 'USD',
      internalNotes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (client: ClientRecord) => {
    setEditing(client);
    setForm({
      companyName: client.companyName,
      contactPerson: client.contactPerson,
      businessEmail: client.businessEmail,
      website: client.website || '',
      servicesPurchased: client.servicesPurchased || [],
      status: client.status,
      startDate: client.startDate || '',
      contractEndDate: client.contractEndDate || '',
      retainerInput: centsToMajorInput(client.monthlyRetainerCents),
      currency: client.currency || 'USD',
      internalNotes: client.internalNotes || '',
    });
    setModalOpen(true);
  };

  const toggleService = (title: string) => {
    setForm((prev) => ({
      ...prev,
      servicesPurchased: prev.servicesPurchased.includes(title)
        ? prev.servicesPurchased.filter((s) => s !== title)
        : [...prev.servicesPurchased, title],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!VALIDATION.EMAIL_REGEX.test(form.businessEmail.trim())) {
      showToast('Please enter a valid business email.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        companyName: form.companyName,
        contactPerson: form.contactPerson,
        businessEmail: form.businessEmail,
        website: form.website,
        servicesPurchased: form.servicesPurchased,
        status: form.status,
        startDate: form.startDate,
        contractEndDate: form.contractEndDate,
        monthlyRetainerCents: majorToCents(form.retainerInput),
        currency: form.currency,
        internalNotes: form.internalNotes,
      };
      if (editing) {
        await updateClient(editing.id, payload);
        showToast(`Updated client ${form.companyName}.`, 'success');
      } else {
        await createClient(payload);
        showToast(`Added client ${form.companyName}.`, 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save client.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (client: ClientRecord) => {
    try {
      await updateClient(client.id, { status: 'Archived' });
      showToast(`Archived ${client.companyName}.`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to archive client.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteClient(deleteTarget.id, deleteTarget.companyName);
      showToast(`Deleted client ${deleteTarget.companyName}.`, 'success');
      setDeleteTarget(null);
      if (detailClient?.id === deleteTarget.id) setDetailClient(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete client.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Client Management"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Client</span>
        </button>
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...CLIENT_STATUSES] as const).map((status) => (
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
            placeholder="Search company, contact, email..."
            className="w-full bg-[#191919] border border-[#282828] pl-9 pr-3 py-2 text-xs text-[#F5F3ED] placeholder-[#666] focus:border-[#F5C400] focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-[#191919] border border-[#282828]">
        {loading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-12 bg-[#101010] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-[#F5F3ED]">No clients found.</p>
            <button
              type="button"
              onClick={openNew}
              className="px-4 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold cursor-pointer"
            >
              Add First Client
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#282828] text-[#A4A4A4]">
                  <th className="py-3 px-4 font-medium">Company</th>
                  <th className="py-3 px-4 font-medium">Contact</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Monthly Retainer</th>
                  <th className="py-3 px-4 font-medium">Contract Window</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {filtered.map((client) => (
                  <tr key={client.id} className="hover:bg-[#202020]">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setDetailClient(client)}
                        className="font-semibold text-[#F5F3ED] hover:text-[#F5C400] text-left cursor-pointer"
                      >
                        {client.companyName}
                      </button>
                      <div className="text-[11px] text-[#A4A4A4]">
                        {(client.servicesPurchased || []).join(' · ') || 'No services tagged'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#A4A4A4]">
                      <div>{client.contactPerson}</div>
                      <div className="text-[11px]">{client.businessEmail}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          client.status === 'Active'
                            ? 'text-emerald-400 font-medium'
                            : client.status === 'Archived'
                              ? 'text-[#A4A4A4]'
                              : 'text-[#F5C400] font-medium'
                        }
                      >
                        {client.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#F5F3ED]">
                      {formatCurrency(client.monthlyRetainerCents, client.currency)}/mo
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#A4A4A4]">
                      {client.startDate || '—'} → {client.contractEndDate || 'Ongoing'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailClient(client)}
                          className="px-2.5 py-1 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(client)}
                          className="px-2.5 py-1 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] cursor-pointer"
                        >
                          Edit
                        </button>
                        {client.status !== 'Archived' && (
                          <button
                            type="button"
                            onClick={() => void handleArchive(client)}
                            className="p-1.5 text-[#A4A4A4] hover:text-[#F5C400] cursor-pointer"
                            title="Archive client"
                            aria-label={`Archive ${client.companyName}`}
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(client)}
                          className="p-1.5 text-[#A4A4A4] hover:text-red-400 cursor-pointer"
                          aria-label={`Delete ${client.companyName}`}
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

      {/* Client Detail Drawer */}
      {detailClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl bg-[#191919] border-l border-[#282828] h-full overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#282828] pb-4">
              <div>
                <p className="text-xs text-[#F5C400]">{detailClient.status} Client</p>
                <h2 className="text-2xl font-bold text-[#F5F3ED]">{detailClient.companyName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailClient(null)}
                className="px-3 py-1.5 border border-[#282828] text-xs text-[#A4A4A4] hover:text-[#F5F3ED] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-[#101010] border border-[#282828] p-4">
              <div>
                <p className="text-[#A4A4A4]">Contact</p>
                <p className="text-[#F5F3ED] font-medium mt-0.5">{detailClient.contactPerson}</p>
              </div>
              <div>
                <p className="text-[#A4A4A4]">Email</p>
                <p className="text-[#F5F3ED] mt-0.5">{detailClient.businessEmail}</p>
              </div>
              <div>
                <p className="text-[#A4A4A4]">Monthly Retainer</p>
                <p className="text-[#F5C400] font-mono tabular-nums mt-0.5">
                  {formatCurrency(detailClient.monthlyRetainerCents, detailClient.currency)}
                </p>
              </div>
              <div>
                <p className="text-[#A4A4A4]">Contract</p>
                <p className="text-[#F5F3ED] font-mono tabular-nums mt-0.5">
                  {detailClient.startDate || '—'} → {detailClient.contractEndDate || 'Ongoing'}
                </p>
              </div>
            </div>

            {detailClient.internalNotes && (
              <div className="space-y-1.5 text-xs">
                <p className="text-[#A4A4A4] uppercase tracking-wider">Internal Notes</p>
                <p className="text-[#F5F3ED] bg-[#101010] border border-[#282828] p-4 whitespace-pre-line">
                  {detailClient.internalNotes}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400]">
                Associated Projects
              </h3>
              {projects.filter((p) => p.clientId === detailClient.id).length === 0 ? (
                <p className="text-xs text-[#A4A4A4]">No projects assigned to this client yet.</p>
              ) : (
                <ul className="space-y-2">
                  {projects
                    .filter((p) => p.clientId === detailClient.id)
                    .map((p) => (
                      <li
                        key={p.id}
                        className="bg-[#101010] border border-[#282828] p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="text-[#F5F3ED] font-medium">{p.title}</p>
                          <p className="text-[#A4A4A4]">
                            {p.status} · Due {p.deadline || 'TBD'}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-[#F5C400]">
                          {formatCurrency(p.valueCents, p.currency)}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400]">
                Payment History
              </h3>
              {payments.filter((p) => p.clientId === detailClient.id).length === 0 ? (
                <p className="text-xs text-[#A4A4A4]">No payments recorded for this client yet.</p>
              ) : (
                <ul className="space-y-2">
                  {payments
                    .filter((p) => p.clientId === detailClient.id)
                    .map((pay) => (
                      <li
                        key={pay.id}
                        className="bg-[#101010] border border-[#282828] p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="text-[#F5F3ED] font-medium">
                            {pay.invoiceNumber || pay.reference || pay.paymentMethod}
                          </p>
                          <p className="text-[#A4A4A4]">
                            {pay.status} · {pay.paymentDate}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-[#F5F3ED]">
                          {formatCurrency(pay.amountCents, pay.currency)}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-bold text-[#F5F3ED] border-b border-[#282828] pb-3">
              {editing ? `Edit Client: ${editing.companyName}` : 'Add New Client'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Company / Brand Name *</label>
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Contact Person *</label>
                <input
                  type="text"
                  required
                  value={form.contactPerson}
                  onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Business Email *</label>
                <input
                  type="email"
                  required
                  value={form.businessEmail}
                  onChange={(e) => setForm((f) => ({ ...f, businessEmail: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Website</label>
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ClientStatus }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {CLIENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-[#A4A4A4]">Monthly Retainer</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.retainerInput}
                    onChange={(e) => setForm((f) => ({ ...f, retainerInput: e.target.value }))}
                    className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm font-mono text-[#F5F3ED]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[#A4A4A4]">Currency</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))}
                    className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Contract End Date</label>
                <input
                  type="date"
                  value={form.contractEndDate}
                  onChange={(e) => setForm((f) => ({ ...f, contractEndDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-[#A4A4A4] block">Services Purchased</label>
              <div className="flex flex-wrap gap-2">
                {services.map((svc) => {
                  const active = form.servicesPurchased.includes(svc.title);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.title)}
                      className={`px-3 py-1.5 border text-xs cursor-pointer ${
                        active
                          ? 'bg-[#F5C400] text-[#101010] border-[#F5C400] font-medium'
                          : 'bg-[#101010] text-[#A4A4A4] border-[#282828]'
                      }`}
                    >
                      {svc.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-[#A4A4A4]">Internal Notes</label>
              <textarea
                rows={3}
                value={form.internalNotes}
                onChange={(e) => setForm((f) => ({ ...f, internalNotes: e.target.value }))}
                className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#282828]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-[#282828] text-xs text-[#F5F3ED] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : editing ? 'Save Client' : 'Create Client'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Client Record"
        description={`Delete ${deleteTarget?.companyName || 'this client'}? Any linked projects or payments remain intact but unlinked unless removed separately.`}
        confirmLabel="Delete Client"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
