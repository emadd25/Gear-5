import React, { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import {
  HERO_CAMPAIGN_IMAGE,
  WORK_COSMETICS_IMAGE,
  WORK_HAIRCARE_IMAGE,
  WORK_SKINCARE_IMAGE,
} from '../../data/defaultContent';
import {
  createPortfolioItem,
  deletePortfolioItem,
  fetchAllPortfolioAdmin,
  seedPublicCmsDefaults,
  updatePortfolioItem,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import type { PortfolioItem, PortfolioStatus } from '../../types/gear5';

const IMAGE_PRESETS = [
  {
    label: 'Skincare Editorial Concept',
    url: WORK_SKINCARE_IMAGE,
  },
  {
    label: 'Cosmetics Editorial Concept',
    url: WORK_COSMETICS_IMAGE,
  },
  {
    label: 'Haircare Editorial Concept',
    url: WORK_HAIRCARE_IMAGE,
  },
  {
    label: 'Hero Beauty Campaign',
    url: HERO_CAMPAIGN_IMAGE,
  },
];

export const AdminPortfolio: React.FC = () => {
  const { services, refreshSiteData } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Portfolio Manager — Gear 5 Admin',
    description: 'Create, edit, publish, unpublish, and delete Gear 5 portfolio projects.',
  });

  const [projects, setProjects] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    brandName: '',
    industry: 'Skincare',
    summary: '',
    description: '',
    servicesProvided: [] as string[],
    verifiedResults: '',
    isDemonstration: true,
    featuredImage: IMAGE_PRESETS[0].url,
    status: 'Published' as PortfolioStatus,
    sortOrder: 1,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchAllPortfolioAdmin();
      setProjects(items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load portfolio.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm({
      title: '',
      brandName: '',
      industry: 'Skincare',
      summary: '',
      description: '',
      servicesProvided: ['Creative Strategy'],
      verifiedResults: '',
      isDemonstration: true,
      featuredImage: IMAGE_PRESETS[0].url,
      status: 'Published',
      sortOrder: projects.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item: PortfolioItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      brandName: item.brandName,
      industry: item.industry,
      summary: item.summary,
      description: item.description,
      servicesProvided: item.servicesProvided,
      verifiedResults: item.verifiedResults || '',
      isDemonstration: item.isDemonstration,
      featuredImage: item.featuredImage,
      status: item.status,
      sortOrder: item.sortOrder,
    });
    setModalOpen(true);
  };

  const toggleService = (title: string) => {
    setForm((prev) => ({
      ...prev,
      servicesProvided: prev.servicesProvided.includes(title)
        ? prev.servicesProvided.filter((s) => s !== title)
        : [...prev.servicesProvided, title],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updatePortfolioItem(editing.id, form);
        showToast(`Updated "${form.title}".`, 'success');
      } else {
        await createPortfolioItem(form);
        showToast(`Added "${form.title}".`, 'success');
      }
      setModalOpen(false);
      await load();
      await refreshSiteData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save portfolio project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: PortfolioItem) => {
    const nextStatus: PortfolioStatus = item.status === 'Published' ? 'Draft' : 'Published';
    try {
      await updatePortfolioItem(item.id, { status: nextStatus });
      showToast(`${item.title} is now ${nextStatus}.`, 'success');
      await load();
      await refreshSiteData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to change status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePortfolioItem(deleteTarget.id, deleteTarget.title);
      showToast(`Deleted "${deleteTarget.title}".`, 'success');
      setDeleteTarget(null);
      await load();
      await refreshSiteData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete project.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleImportSamples = async () => {
    setSaving(true);
    try {
      await seedPublicCmsDefaults();
      await load();
      await refreshSiteData();
      showToast('Initialized sample demonstration portfolio & CMS defaults.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to seed samples.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = 'w-full bg-canvas border border-hairline px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none';

  return (
    <AdminLayout
      title="Portfolio Manager"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-obsidian text-xs font-semibold hover:bg-gold-hover cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Project</span>
        </button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-80 bg-surface border border-hairline animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-surface border border-hairline p-12 text-center space-y-4">
          <p className="text-base font-semibold text-ink">No portfolio items stored in Firestore yet.</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            The public website displays clearly labelled default demonstration layouts until you add or import projects into Firestore.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleImportSamples()}
              disabled={saving}
              className="px-4 py-2 border border-accent-border text-accent-text text-xs font-semibold hover:bg-gold hover:text-obsidian cursor-pointer"
            >
              Import Sample Demonstration Layouts
            </button>
            <button
              type="button"
              onClick={openNew}
              className="px-4 py-2 bg-gold text-obsidian text-xs font-semibold cursor-pointer"
            >
              Create Custom Project
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((item) => (
            <div key={item.id} className="bg-surface border border-hairline flex flex-col">
              <MediaFrame
                src={item.featuredImage}
                alt={item.title}
                title={item.title}
                className="aspect-[4/3] border-b border-hairline"
              />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-accent-text font-medium">{item.industry}</span>
                    <span
                      className={
                        item.status === 'Published'
                          ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                          : 'text-muted'
                      }
                    >
                      {item.status}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-ink">{item.title}</h2>
                  <p className="text-xs text-muted">
                    {item.brandName}
                    {item.isDemonstration ? ' · Demonstration Concept' : ''}
                  </p>
                  <p className="text-xs text-muted line-clamp-2">{item.summary}</p>
                </div>

                <div className="pt-3 border-t border-subtle flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => void togglePublish(item)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-hairline text-ink hover:border-accent-border cursor-pointer"
                  >
                    {item.status === 'Published' ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="px-2.5 py-1.5 border border-hairline text-ink hover:border-accent-border cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 text-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface border border-hairline p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-bold text-ink border-b border-hairline pb-3">
              {editing ? `Edit Project: ${editing.title}` : 'Add Portfolio Project'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                <label className="text-muted">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={form.brandName}
                  onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Industry *</label>
                <input
                  type="text"
                  required
                  value={form.industry}
                  onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                  placeholder="Skincare, Haircare, Cosmetics..."
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Publication Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PortfolioStatus }))}
                  className={fieldClass}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Sort Order</label>
                <input
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))}
                  className={`${fieldClass} font-mono`}
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDemonstration}
                onChange={(e) => setForm((f) => ({ ...f, isDemonstration: e.target.checked }))}
                className="accent-[#F5C400] w-4 h-4"
              />
              <span>Label clearly as a sample demonstration concept</span>
            </label>

            <div className="space-y-2 text-xs">
              <label className="text-muted block">Featured Image URL or Preset</label>
              <div className="flex flex-wrap gap-2 pb-1">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, featuredImage: preset.url }))}
                    className={`px-2.5 py-1 border text-[11px] cursor-pointer ${
                      form.featuredImage === preset.url
                        ? 'border-accent-border text-accent-text font-medium'
                        : 'border-hairline text-muted'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={form.featuredImage}
                onChange={(e) => setForm((f) => ({ ...f, featuredImage: e.target.value }))}
                className="w-full bg-canvas border border-hairline px-3 py-2 text-xs font-mono text-ink"
              />
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-muted block">Services Provided</label>
              <div className="flex flex-wrap gap-2">
                {services.map((svc) => {
                  const active = form.servicesProvided.includes(svc.title);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.title)}
                      className={`px-3 py-1.5 border text-xs cursor-pointer ${
                        active
                          ? 'bg-gold text-obsidian border-gold font-medium'
                          : 'bg-canvas text-muted border-hairline'
                      }`}
                    >
                      {svc.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-muted">Short Summary *</label>
              <textarea
                rows={2}
                required
                value={form.summary}
                onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-muted">Full Project Description *</label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-muted">Verified Results (Optional — only enter verified metrics)</label>
              <input
                type="text"
                value={form.verifiedResults}
                onChange={(e) => setForm((f) => ({ ...f, verifiedResults: e.target.value }))}
                placeholder="Leave blank or note Demonstration Concept"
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
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Portfolio Project"
        description={`Delete "${deleteTarget?.title || 'this project'}" from the portfolio?`}
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
