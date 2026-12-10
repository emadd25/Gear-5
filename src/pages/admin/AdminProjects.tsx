import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import {
  createProject,
  deleteProject,
  fetchClients,
  fetchProjects,
  updateProject,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import {
  centsToMajorInput,
  CURRENCIES,
  formatCurrency,
  majorToCents,
  PROJECT_STATUSES,
  type ClientRecord,
  type CurrencyCode,
  type ProjectRecord,
  type ProjectStatus,
} from '../../types/gear5';

export const AdminProjects: React.FC = () => {
  const { settings } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Projects — Gear 5 Admin',
    description: 'Track client creative strategy projects, deadlines, and project values.',
  });

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    clientId: '',
    title: '',
    description: '',
    deliverables: '',
    status: 'Not Started' as ProjectStatus,
    deadline: '',
    valueInput: '0',
    currency: (settings.defaultCurrency || 'USD') as CurrencyCode,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pr, cl] = await Promise.all([fetchProjects(), fetchClients()]);
      setProjects(pr);
      setClients(cl);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load projects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const openNew = () => {
    if (clients.length === 0) {
      showToast('Create a Client first before assigning a Project.', 'error');
      return;
    }
    setEditing(null);
    setForm({
      clientId: clients[0].id,
      title: '',
      description: '',
      deliverables: '',
      status: 'Not Started',
      deadline: '',
      valueInput: '0',
      currency: settings.defaultCurrency || 'USD',
    });
    setModalOpen(true);
  };

  const openEdit = (project: ProjectRecord) => {
    setEditing(project);
    setForm({
      clientId: project.clientId,
      title: project.title,
      description: project.description || '',
      deliverables: project.deliverables || '',
      status: project.status,
      deadline: project.deadline || '',
      valueInput: centsToMajorInput(project.valueCents),
      currency: project.currency || 'USD',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === form.clientId);
    if (!client) {
      showToast('Please select a valid client.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        clientId: client.id,
        clientName: client.companyName,
        title: form.title,
        description: form.description,
        deliverables: form.deliverables,
        status: form.status,
        deadline: form.deadline,
        valueCents: majorToCents(form.valueInput),
        currency: form.currency,
      };
      if (editing) {
        await updateProject(editing.id, payload);
        showToast(`Updated project ${form.title}.`, 'success');
      } else {
        await createProject(payload);
        showToast(`Created project ${form.title}.`, 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const markCompleted = async (project: ProjectRecord) => {
    try {
      await updateProject(project.id, { status: 'Completed' });
      showToast(`Marked ${project.title} as Completed.`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update project.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id, deleteTarget.title);
      showToast(`Deleted project ${deleteTarget.title}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete project.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const fieldClass = 'w-full bg-canvas border border-hairline px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none';

  return (
    <AdminLayout
      title="Project Management"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-obsidian text-xs font-semibold hover:bg-gold-hover cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Project</span>
        </button>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {(['All', ...PROJECT_STATUSES] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              statusFilter === status
                ? 'bg-gold text-obsidian border-gold font-semibold'
                : 'bg-surface text-muted border-hairline hover:text-ink'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="bg-surface border border-hairline">
        {loading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-12 bg-canvas animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-ink">No projects in this view.</p>
            {clients.length > 0 && (
              <button
                type="button"
                onClick={openNew}
                className="px-4 py-2 bg-gold text-obsidian text-xs font-semibold cursor-pointer"
              >
                Create Project
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-hairline text-muted">
                  <th className="py-3 px-4 font-medium">Project</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Deadline</th>
                  <th className="py-3 px-4 font-medium text-right">Value</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {filtered.map((project) => (
                  <tr key={project.id} className="hover:bg-hover-row">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ink">{project.title}</div>
                      {project.deliverables && (
                        <div className="text-[11px] text-muted truncate max-w-xs">
                          {project.deliverables}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-muted">{project.clientName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          project.status === 'Completed'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : project.status === 'On Hold'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-accent-text font-medium'
                        }
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-muted">
                      {project.deadline || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-ink">
                      {formatCurrency(project.valueCents, project.currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {project.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => void markCompleted(project)}
                            className="p-1.5 text-muted hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
                            title="Mark completed"
                            aria-label={`Mark ${project.title} completed`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          className="px-2.5 py-1 border border-hairline text-ink hover:border-accent-border cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          className="p-1.5 text-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                          aria-label={`Delete ${project.title}`}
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-surface border border-hairline p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-bold text-ink border-b border-hairline pb-3">
              {editing ? `Edit Project: ${editing.title}` : 'Create Project'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-muted">Client *</label>
                <select
                  required
                  value={form.clientId}
                  onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
                  className={fieldClass}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-muted">Project Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ProjectStatus }))}
                  className={fieldClass}
                >
                  {PROJECT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Project Value</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.valueInput}
                  onChange={(e) => setForm((f) => ({ ...f, valueInput: e.target.value }))}
                  className={`${fieldClass} font-mono`}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))}
                  className={fieldClass}
                >
                  {CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-muted">Deliverables Summary</label>
              <input
                type="text"
                value={form.deliverables}
                onChange={(e) => setForm((f) => ({ ...f, deliverables: e.target.value }))}
                placeholder="e.g. Q1 Research Deck, 12 UGC Scripts, 8 Static Concepts"
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-muted">Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-hairline text-xs text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-gold text-obsidian text-xs font-semibold hover:bg-gold-hover disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : editing ? 'Save Project' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Permanently delete "${deleteTarget?.title || 'this project'}"?`}
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
