import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import {
  createInvoice,
  createPayment,
  deleteInvoice,
  deletePayment,
  fetchClients,
  fetchInvoices,
  fetchPayments,
  fetchProjects,
  updateInvoice,
  updatePayment,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  centsToMajorInput,
  CURRENCIES,
  formatCurrency,
  INVOICE_STATUSES,
  majorToCents,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type ClientRecord,
  type CurrencyCode,
  type InvoiceRecord,
  type InvoiceStatus,
  type PaymentMethod,
  type PaymentRecord,
  type PaymentStatus,
  type ProjectRecord,
} from '../../types/gear5';

export const AdminPayments: React.FC = () => {
  const { settings } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Payments & Invoices — Gear 5 Admin',
    description: 'Manual revenue tracking, client payment history, and invoice management.',
  });

  const [tab, setTab] = useState<'payments' | 'invoices'>('payments');
  const [clientFilter, setClientFilter] = useState<string>('All');
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'payment' | 'invoice';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const defaultCurrency = settings.defaultCurrency || 'USD';

  const [payForm, setPayForm] = useState({
    clientId: '',
    projectId: '',
    invoiceNumber: '',
    amountInput: '0',
    currency: defaultCurrency as CurrencyCode,
    paymentDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    paymentMethod: 'Bank Transfer' as PaymentMethod,
    reference: '',
    status: 'Paid' as PaymentStatus,
    notes: '',
  });

  const [invForm, setInvForm] = useState({
    invoiceNumber: '',
    clientId: '',
    projectId: '',
    amountInput: '0',
    currency: defaultCurrency as CurrencyCode,
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    status: 'Pending' as InvoiceStatus,
    lineItemsSummary: '',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pay, inv, cl, pr] = await Promise.all([
        fetchPayments(),
        fetchInvoices(),
        fetchClients(),
        fetchProjects(),
      ]);
      setPayments(pay);
      setInvoices(inv);
      setClients(cl);
      setProjects(pr);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load payment records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useMemo(() => {
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const scopedPayments =
      clientFilter === 'All' ? payments : payments.filter((p) => p.clientId === clientFilter);

    const paidTotal = scopedPayments
      .filter((p) => p.status === 'Paid')
      .reduce((acc, p) => acc + p.amountCents, 0);
    const outstandingTotal = scopedPayments
      .filter((p) => p.status === 'Pending' || p.status === 'Overdue')
      .reduce((acc, p) => acc + p.amountCents, 0);
    const monthlyTotal = scopedPayments
      .filter((p) => p.status === 'Paid' && (p.paymentDate || '').startsWith(monthPrefix))
      .reduce((acc, p) => acc + p.amountCents, 0);

    return { paidTotal, outstandingTotal, monthlyTotal };
  }, [payments, clientFilter]);

  const filteredPayments = useMemo(
    () => (clientFilter === 'All' ? payments : payments.filter((p) => p.clientId === clientFilter)),
    [payments, clientFilter]
  );

  const filteredInvoices = useMemo(
    () => (clientFilter === 'All' ? invoices : invoices.filter((i) => i.clientId === clientFilter)),
    [invoices, clientFilter]
  );

  const openNewPayment = () => {
    if (clients.length === 0) {
      showToast('Create a Client first before recording a payment.', 'error');
      return;
    }
    setEditingPayment(null);
    setPayForm({
      clientId: clients[0].id,
      projectId: '',
      invoiceNumber: '',
      amountInput: '0',
      currency: defaultCurrency,
      paymentDate: new Date().toISOString().slice(0, 10),
      dueDate: '',
      paymentMethod: 'Bank Transfer',
      reference: '',
      status: 'Paid',
      notes: '',
    });
    setPaymentModalOpen(true);
  };

  const openEditPayment = (p: PaymentRecord) => {
    setEditingPayment(p);
    setPayForm({
      clientId: p.clientId,
      projectId: p.projectId || '',
      invoiceNumber: p.invoiceNumber || '',
      amountInput: centsToMajorInput(p.amountCents),
      currency: p.currency,
      paymentDate: p.paymentDate,
      dueDate: p.dueDate || '',
      paymentMethod: p.paymentMethod,
      reference: p.reference || '',
      status: p.status,
      notes: p.notes || '',
    });
    setPaymentModalOpen(true);
  };

  const openNewInvoice = () => {
    if (clients.length === 0) {
      showToast('Create a Client first before issuing an invoice.', 'error');
      return;
    }
    setEditingInvoice(null);
    setInvForm({
      invoiceNumber: `G5-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
      clientId: clients[0].id,
      projectId: '',
      amountInput: '0',
      currency: defaultCurrency,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: '',
      status: 'Pending',
      lineItemsSummary: '',
      notes: '',
    });
    setInvoiceModalOpen(true);
  };

  const openEditInvoice = (inv: InvoiceRecord) => {
    setEditingInvoice(inv);
    setInvForm({
      invoiceNumber: inv.invoiceNumber,
      clientId: inv.clientId,
      projectId: inv.projectId || '',
      amountInput: centsToMajorInput(inv.amountCents),
      currency: inv.currency,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      status: inv.status,
      lineItemsSummary: inv.lineItemsSummary || '',
      notes: inv.notes || '',
    });
    setInvoiceModalOpen(true);
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === payForm.clientId);
    if (!client) return;
    setSaving(true);
    try {
      const payload = {
        clientId: client.id,
        clientName: client.companyName,
        projectId: payForm.projectId,
        invoiceNumber: payForm.invoiceNumber,
        amountCents: majorToCents(payForm.amountInput),
        currency: payForm.currency,
        paymentDate: payForm.paymentDate,
        dueDate: payForm.dueDate,
        paymentMethod: payForm.paymentMethod,
        reference: payForm.reference,
        status: payForm.status,
        notes: payForm.notes,
      };
      if (editingPayment) {
        await updatePayment(editingPayment.id, payload);
        showToast('Payment record updated.', 'success');
      } else {
        await createPayment(payload);
        showToast('Payment recorded.', 'success');
      }
      setPaymentModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save payment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === invForm.clientId);
    if (!client) return;
    setSaving(true);
    try {
      const payload = {
        invoiceNumber: invForm.invoiceNumber,
        clientId: client.id,
        clientName: client.companyName,
        projectId: invForm.projectId,
        amountCents: majorToCents(invForm.amountInput),
        currency: invForm.currency,
        issueDate: invForm.issueDate,
        dueDate: invForm.dueDate,
        status: invForm.status,
        lineItemsSummary: invForm.lineItemsSummary,
        notes: invForm.notes,
      };
      if (editingInvoice) {
        await updateInvoice(editingInvoice.id, payload);
        showToast(`Invoice ${invForm.invoiceNumber} updated.`, 'success');
      } else {
        await createInvoice(payload);
        showToast(`Invoice ${invForm.invoiceNumber} saved.`, 'success');
      }
      setInvoiceModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save invoice.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'payment') {
        await deletePayment(deleteTarget.id);
      } else {
        await deleteInvoice(deleteTarget.id, deleteTarget.label);
      }
      showToast(`Deleted ${deleteTarget.kind} ${deleteTarget.label}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete record.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Payments & Invoices"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openNewInvoice}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#282828] text-xs font-medium text-[#F5F3ED] hover:border-[#F5C400] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Invoice</span>
          </button>
          <button
            type="button"
            onClick={openNewPayment}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </button>
        </div>
      }
    >
      {/* Revenue Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#191919] border border-[#282828] p-6 space-y-2">
          <span className="text-xs text-[#A4A4A4]">Total Revenue Received</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#F5F3ED]">
            {formatCurrency(summary.paidTotal, defaultCurrency)}
          </p>
        </div>
        <div className="bg-[#191919] border border-[#282828] p-6 space-y-2">
          <span className="text-xs text-[#A4A4A4]">Outstanding Balance</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#F5C400]">
            {formatCurrency(summary.outstandingTotal, defaultCurrency)}
          </p>
        </div>
        <div className="bg-[#191919] border border-[#282828] p-6 space-y-2">
          <span className="text-xs text-[#A4A4A4]">Monthly Revenue (Current Month)</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {formatCurrency(summary.monthlyTotal, defaultCurrency)}
          </p>
        </div>
      </div>

      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`px-4 py-2 text-xs font-medium border cursor-pointer ${
              tab === 'payments'
                ? 'bg-[#F5C400] text-[#101010] border-[#F5C400]'
                : 'bg-[#191919] text-[#A4A4A4] border-[#282828]'
            }`}
          >
            Payment Records ({filteredPayments.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('invoices')}
            className={`px-4 py-2 text-xs font-medium border cursor-pointer ${
              tab === 'invoices'
                ? 'bg-[#F5C400] text-[#101010] border-[#F5C400]'
                : 'bg-[#191919] text-[#A4A4A4] border-[#282828]'
            }`}
          >
            Invoices ({filteredInvoices.length})
          </button>
        </div>

        <select
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          aria-label="Filter by client"
          className="bg-[#191919] border border-[#282828] px-3 py-2 text-xs text-[#F5F3ED] focus:border-[#F5C400] focus:outline-none"
        >
          <option value="All">All Clients</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#191919] border border-[#282828]">
        {loading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-12 bg-[#101010] animate-pulse" />
            ))}
          </div>
        ) : tab === 'payments' ? (
          filteredPayments.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#A4A4A4]">
              No manual payment records yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#282828] text-[#A4A4A4]">
                    <th className="py-3 px-4 font-medium">Client</th>
                    <th className="py-3 px-4 font-medium">Method / Reference</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium text-right">Amount</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]">
                  {filteredPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-[#202020]">
                      <td className="py-3 px-4 font-semibold text-[#F5F3ED]">
                        <div>{pay.clientName}</div>
                        {pay.invoiceNumber && (
                          <div className="text-[11px] font-mono text-[#A4A4A4]">
                            {pay.invoiceNumber}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#A4A4A4]">
                        <div>{pay.paymentMethod}</div>
                        {pay.reference && <div className="text-[11px] font-mono">{pay.reference}</div>}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            pay.status === 'Paid'
                              ? 'text-emerald-400 font-medium'
                              : pay.status === 'Overdue'
                                ? 'text-red-400 font-medium'
                                : 'text-[#F5C400] font-medium'
                          }
                        >
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#A4A4A4]">
                        {pay.paymentDate || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F3ED]">
                        {formatCurrency(pay.amountCents, pay.currency)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditPayment(pay)}
                            className="px-2.5 py-1 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: 'payment',
                                id: pay.id,
                                label: `${pay.clientName} (${formatCurrency(pay.amountCents, pay.currency)})`,
                              })
                            }
                            className="p-1.5 text-[#A4A4A4] hover:text-red-400 cursor-pointer"
                            aria-label="Delete payment"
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
          )
        ) : filteredInvoices.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#A4A4A4]">
            No invoices recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#282828] text-[#A4A4A4]">
                  <th className="py-3 px-4 font-medium">Invoice #</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Issue / Due</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#202020]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#F5C400]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-[#F5F3ED]">{inv.clientName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          inv.status === 'Paid'
                            ? 'text-emerald-400 font-medium'
                            : inv.status === 'Overdue'
                              ? 'text-red-400 font-medium'
                              : 'text-[#F5C400] font-medium'
                        }
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#A4A4A4]">
                      {inv.issueDate} → {inv.dueDate || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F3ED]">
                      {formatCurrency(inv.amountCents, inv.currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditInvoice(inv)}
                          className="px-2.5 py-1 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'invoice',
                              id: inv.id,
                              label: inv.invoiceNumber,
                            })
                          }
                          className="p-1.5 text-[#A4A4A4] hover:text-red-400 cursor-pointer"
                          aria-label={`Delete invoice ${inv.invoiceNumber}`}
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

      {/* Payment Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSavePayment}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-bold text-[#F5F3ED] border-b border-[#282828] pb-3">
              {editingPayment ? 'Edit Payment Record' : 'Record Manual Payment'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Client *</label>
                <select
                  required
                  value={payForm.clientId}
                  onChange={(e) => setPayForm((f) => ({ ...f, clientId: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Associated Project (Optional)</label>
                <select
                  value={payForm.projectId}
                  onChange={(e) => setPayForm((f) => ({ ...f, projectId: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  <option value="">None</option>
                  {projects
                    .filter((p) => p.clientId === payForm.clientId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Amount *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={payForm.amountInput}
                  onChange={(e) => setPayForm((f) => ({ ...f, amountInput: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm font-mono text-[#F5F3ED]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Currency</label>
                <select
                  value={payForm.currency}
                  onChange={(e) => setPayForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Payment Date *</label>
                <input
                  type="date"
                  required
                  value={payForm.paymentDate}
                  onChange={(e) => setPayForm((f) => ({ ...f, paymentDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Status</label>
                <select
                  value={payForm.status}
                  onChange={(e) => setPayForm((f) => ({ ...f, status: e.target.value as PaymentStatus }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {PAYMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Payment Method</label>
                <select
                  value={payForm.paymentMethod}
                  onChange={(e) =>
                    setPayForm((f) => ({ ...f, paymentMethod: e.target.value as PaymentMethod }))
                  }
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Payment Reference</label>
                <input
                  type="text"
                  value={payForm.reference}
                  onChange={(e) => setPayForm((f) => ({ ...f, reference: e.target.value }))}
                  placeholder="Wire # / ACH Trace"
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[#A4A4A4]">Invoice Number (Optional)</label>
                <input
                  type="text"
                  value={payForm.invoiceNumber}
                  onChange={(e) => setPayForm((f) => ({ ...f, invoiceNumber: e.target.value }))}
                  placeholder="G5-2026-001"
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-[#A4A4A4]">Notes</label>
              <textarea
                rows={3}
                value={payForm.notes}
                onChange={(e) => setPayForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#282828]">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="px-4 py-2 border border-[#282828] text-xs text-[#F5F3ED] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSaveInvoice}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#191919] border border-[#282828] p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-bold text-[#F5F3ED] border-b border-[#282828] pb-3">
              {editingInvoice ? `Edit Invoice: ${editingInvoice.invoiceNumber}` : 'Create Manual Invoice'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Invoice Number *</label>
                <input
                  type="text"
                  required
                  value={invForm.invoiceNumber}
                  onChange={(e) => setInvForm((f) => ({ ...f, invoiceNumber: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm font-mono text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Client *</label>
                <select
                  required
                  value={invForm.clientId}
                  onChange={(e) => setInvForm((f) => ({ ...f, clientId: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Amount *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={invForm.amountInput}
                  onChange={(e) => setInvForm((f) => ({ ...f, amountInput: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm font-mono text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Currency</label>
                <select
                  value={invForm.currency}
                  onChange={(e) => setInvForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Issue Date *</label>
                <input
                  type="date"
                  required
                  value={invForm.issueDate}
                  onChange={(e) => setInvForm((f) => ({ ...f, issueDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[#A4A4A4]">Due Date *</label>
                <input
                  type="date"
                  required
                  value={invForm.dueDate}
                  onChange={(e) => setInvForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[#A4A4A4]">Status</label>
                <select
                  value={invForm.status}
                  onChange={(e) => setInvForm((f) => ({ ...f, status: e.target.value as InvoiceStatus }))}
                  className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
                >
                  {INVOICE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-[#A4A4A4]">Line Items Summary</label>
              <textarea
                rows={3}
                value={invForm.lineItemsSummary}
                onChange={(e) => setInvForm((f) => ({ ...f, lineItemsSummary: e.target.value }))}
                className="w-full bg-[#101010] border border-[#282828] px-3 py-2 text-sm text-[#F5F3ED]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#282828]">
              <button
                type="button"
                onClick={() => setInvoiceModalOpen(false)}
                className="px-4 py-2 border border-[#282828] text-xs text-[#F5F3ED] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.kind === 'invoice' ? 'Invoice' : 'Payment'}`}
        description={`Are you sure you want to delete ${deleteTarget?.label || 'this record'}?`}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
