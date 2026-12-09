import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import {
  fetchActivityLogs,
  fetchClients,
  fetchLeads,
  fetchPayments,
  fetchProjects,
  seedPublicCmsDefaults,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  formatCurrency,
  formatTimestamp,
  LEAD_STATUSES,
  type ActivityLogRecord,
  type ClientRecord,
  type LeadRecord,
  type PaymentRecord,
  type ProjectRecord,
} from '../../types/gear5';

export const AdminOverview: React.FC = () => {
  const { settings, isSeeded, refreshSiteData } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Admin Overview — Gear 5',
    description: 'Private business metrics and recent activity for Gear 5.',
  });

  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [l, c, pr, pay, act] = await Promise.all([
        fetchLeads(),
        fetchClients(),
        fetchProjects(),
        fetchPayments(),
        fetchActivityLogs(15),
      ]);
      setLeads(l);
      setClients(c);
      setProjects(pr);
      setPayments(pay);
      setLogs(act);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedPublicCmsDefaults();
      await refreshSiteData();
      await loadAll();
      showToast('Public CMS defaults initialized in Firestore.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to initialize defaults.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const metrics = useMemo(() => {
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const totalLeads = leads.length;
    const newEnquiries = leads.filter((l) => l.status === 'New').length;
    const qualifiedLeads = leads.filter((l) => l.status === 'Qualified').length;
    const discoveryCallsBooked = leads.filter(
      (l) => l.discoveryCallBooked || l.status === 'Discovery Call Booked'
    ).length;

    const activeClients = clients.filter((c) => c.status === 'Active').length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;

    const paidPayments = payments.filter((p) => p.status === 'Paid');
    const outstandingPayments = payments.filter(
      (p) => p.status === 'Pending' || p.status === 'Overdue'
    );

    const totalRevenueCents = paidPayments.reduce((sum, p) => sum + p.amountCents, 0);
    const outstandingCents = outstandingPayments.reduce((sum, p) => sum + p.amountCents, 0);
    const monthRevenueCents = paidPayments
      .filter((p) => (p.paymentDate || '').startsWith(currentMonthPrefix))
      .reduce((sum, p) => sum + p.amountCents, 0);

    return {
      totalLeads,
      newEnquiries,
      qualifiedLeads,
      discoveryCallsBooked,
      activeClients,
      completedProjects,
      totalRevenueCents,
      outstandingCents,
      monthRevenueCents,
    };
  }, [leads, clients, projects, payments]);

  const leadPipelineCounts = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...LEAD_STATUSES.map((st) => leads.filter((l) => l.status === st).length)
    );
    return LEAD_STATUSES.map((status) => {
      const count = leads.filter((l) => l.status === status).length;
      return { status, count, pct: Math.round((count / maxCount) * 100) };
    });
  }, [leads]);

  const currency = settings.defaultCurrency || 'USD';

  const kpis = [
    { label: 'Total Leads', value: String(metrics.totalLeads), href: '/admin/leads' },
    { label: 'New Enquiries', value: String(metrics.newEnquiries), href: '/admin/leads' },
    { label: 'Qualified Leads', value: String(metrics.qualifiedLeads), href: '/admin/leads' },
    {
      label: 'Discovery Calls Booked',
      value: String(metrics.discoveryCallsBooked),
      href: '/admin/leads',
    },
    { label: 'Active Clients', value: String(metrics.activeClients), href: '/admin/clients' },
    {
      label: 'Completed Projects',
      value: String(metrics.completedProjects),
      href: '/admin/projects',
    },
    {
      label: 'Total Revenue Received',
      value: formatCurrency(metrics.totalRevenueCents, currency),
      href: '/admin/payments',
    },
    {
      label: 'Outstanding Payments',
      value: formatCurrency(metrics.outstandingCents, currency),
      href: '/admin/payments',
    },
    {
      label: 'Revenue This Month',
      value: formatCurrency(metrics.monthRevenueCents, currency),
      href: '/admin/payments',
    },
  ];

  return (
    <AdminLayout
      title="Business Overview"
      actions={
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#282828] text-xs font-medium text-[#F5F3ED] hover:border-[#F5C400] transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {!isSeeded && (
        <div className="bg-[#191919] border border-[#F5C400]/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#F5F3ED] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5C400]" />
              <span>Initialize Editable Public Website Content in Firestore</span>
            </p>
            <p className="text-xs text-[#A4A4A4]">
              Save the default Gear 5 homepage copy, 5 services, settings, and demonstration portfolio items to Firestore so you can customize them live.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSeedDefaults()}
            disabled={seeding}
            className="px-4 py-2.5 bg-[#F5C400] text-[#101010] text-xs font-semibold hover:bg-[#FFCF1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {seeding ? 'Initializing...' : 'Initialize CMS Defaults'}
          </button>
        </div>
      )}

      {/* 9 Live Database KPIs */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className="h-28 bg-[#191919] border border-[#282828] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <Link
              key={kpi.label}
              to={kpi.href}
              className="group bg-[#191919] border border-[#282828] hover:border-[#F5C400]/60 p-6 flex flex-col justify-between transition-colors"
            >
              <span className="text-xs font-medium text-[#A4A4A4]">{kpi.label}</span>
              <div className="pt-3 flex items-baseline justify-between gap-2">
                <span className="text-2xl lg:text-3xl font-bold font-mono tabular-nums text-[#F5F3ED]">
                  {kpi.value}
                </span>
                <ArrowRight className="w-4 h-4 text-[#A4A4A4] group-hover:text-[#F5C400] transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pipeline Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#191919] border border-[#282828] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#262626] pb-3">
            <h2 className="text-sm font-bold text-[#F5F3ED]">Lead Pipeline Breakdown</h2>
            <Link to="/admin/leads" className="text-xs text-[#F5C400] hover:underline">
              Manage Leads
            </Link>
          </div>
          <div className="space-y-3.5">
            {leadPipelineCounts.map((row) => (
              <div key={row.status} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F5F3ED]">{row.status}</span>
                  <span className="font-mono tabular-nums text-[#A4A4A4]">{row.count}</span>
                </div>
                <div className="h-2 bg-[#101010] border border-[#262626] overflow-hidden">
                  <div
                    className="h-full bg-[#F5C400] transition-all duration-300"
                    style={{ width: `${row.count === 0 ? 0 : Math.max(4, row.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#191919] border border-[#282828] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#262626] pb-3">
            <h2 className="text-sm font-bold text-[#F5F3ED]">Recent Administrative Activity</h2>
            <span className="text-xs text-[#A4A4A4] tabular-nums">{logs.length} events</span>
          </div>
          {logs.length === 0 ? (
            <p className="text-sm text-[#A4A4A4] py-8 text-center">
              Administrative actions will appear here as your team updates leads, clients, payments, or site content.
            </p>
          ) : (
            <ul className="divide-y divide-[#262626]">
              {logs.slice(0, 7).map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[#F5F3ED] font-medium truncate">{item.summary}</p>
                    <p className="text-[#A4A4A4] truncate">
                      {item.action} · {item.actorEmail}
                    </p>
                  </div>
                  <span className="text-[#A4A4A4] font-mono tabular-nums shrink-0">
                    {formatTimestamp(item.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="bg-[#191919] border border-[#282828] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#262626] pb-3">
          <h2 className="text-sm font-bold text-[#F5F3ED]">Recent Enquiries</h2>
          <Link to="/admin/leads" className="text-xs text-[#F5C400] hover:underline">
            View all leads
          </Link>
        </div>

        {leads.length === 0 ? (
          <p className="text-sm text-[#A4A4A4] py-8 text-center">
            No enquiries submitted yet. Enquiries from the public Contact page will appear here immediately.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#262626] text-[#A4A4A4]">
                  <th className="py-2.5 pr-4 font-medium">Brand</th>
                  <th className="py-2.5 pr-4 font-medium">Contact</th>
                  <th className="py-2.5 pr-4 font-medium">Service</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {leads.slice(0, 6).map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#202020]">
                    <td className="py-3 pr-4 font-medium text-[#F5F3ED]">{lead.brand}</td>
                    <td className="py-3 pr-4 text-[#A4A4A4]">
                      {lead.name} · {lead.email}
                    </td>
                    <td className="py-3 pr-4 text-[#A4A4A4]">{lead.requestedService}</td>
                    <td className="py-3 pr-4 text-[#F5C400]">{lead.status}</td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#A4A4A4]">
                      {formatTimestamp(lead.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
