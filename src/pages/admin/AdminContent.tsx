import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import { DEFAULT_SERVICES } from '../../data/defaultContent';
import {
  fetchAllServicesAdmin,
  saveSiteContent,
  upsertService,
} from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import type { ServiceItem, SiteContent } from '../../types/gear5';

export const AdminContent: React.FC = () => {
  const { siteContent, refreshSiteData } = useSiteData();
  const { showToast } = useToast();

  usePageMeta({
    title: 'Site Content CMS — Gear 5 Admin',
    description: 'Edit homepage, about page, services, and footer copy.',
  });

  const [activeTab, setActiveTab] = useState<'homepage' | 'about' | 'services' | 'footer'>('homepage');
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);
  const [servicesList, setServicesList] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    void (async () => {
      try {
        const remote = await fetchAllServicesAdmin();
        if (remote.length > 0) setServicesList(remote);
      } catch {
        // fallback to DEFAULT_SERVICES until seeded/saved
      }
    })();
  }, []);

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteContent(contentForm);
      await refreshSiteData();
      showToast('Website copy saved and published live.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save site content.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateServiceField = (idx: number, patch: Partial<ServiceItem>) => {
    setServicesList((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleSaveService = async (service: ServiceItem) => {
    setSaving(true);
    try {
      await upsertService(service);
      await refreshSiteData();
      showToast(`Saved "${service.title}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = 'w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink focus:border-accent-border focus:outline-none';
  const serviceFieldClass = 'w-full bg-canvas border border-hairline px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none';

  return (
    <AdminLayout title="Website Content Management">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'homepage', label: 'Homepage & CTAs' },
            { id: 'about', label: 'About Page' },
            { id: 'services', label: 'Services (5)' },
            { id: 'footer', label: 'Footer' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 text-xs font-medium border cursor-pointer ${
              activeTab === t.id
                ? 'bg-gold text-obsidian border-gold font-semibold'
                : 'bg-surface text-muted border-hairline hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab !== 'services' ? (
        <form
          onSubmit={handleSaveSiteContent}
          className="bg-surface border border-hairline p-6 sm:p-8 space-y-6"
        >
          {activeTab === 'homepage' && (
            <div className="space-y-5 text-xs">
              <h2 className="text-lg font-bold text-ink border-b border-hairline pb-3">
                Homepage Hero, Positioning &amp; Conversion Copy
              </h2>
              <div className="space-y-1.5">
                <label className="text-muted">Hero Headline</label>
                <input
                  type="text"
                  required
                  value={contentForm.heroHeadline}
                  onChange={(e) => setContentForm((f) => ({ ...f, heroHeadline: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Hero Supporting Copy</label>
                <textarea
                  rows={3}
                  required
                  value={contentForm.heroSupportingCopy}
                  onChange={(e) =>
                    setContentForm((f) => ({ ...f, heroSupportingCopy: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-muted">Hero Primary CTA Text</label>
                  <input
                    type="text"
                    required
                    value={contentForm.heroPrimaryCta}
                    onChange={(e) =>
                      setContentForm((f) => ({ ...f, heroPrimaryCta: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted">Hero Secondary CTA Text</label>
                  <input
                    type="text"
                    required
                    value={contentForm.heroSecondaryCta}
                    onChange={(e) =>
                      setContentForm((f) => ({ ...f, heroSecondaryCta: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Positioning Headline</label>
                <input
                  type="text"
                  value={contentForm.positioningHeadline}
                  onChange={(e) =>
                    setContentForm((f) => ({ ...f, positioningHeadline: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Positioning Copy</label>
                <textarea
                  rows={4}
                  value={contentForm.positioningCopy}
                  onChange={(e) =>
                    setContentForm((f) => ({ ...f, positioningCopy: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Why Gear 5 Headline</label>
                <input
                  type="text"
                  value={contentForm.whyHeadline}
                  onChange={(e) => setContentForm((f) => ({ ...f, whyHeadline: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-hairline">
                <div className="space-y-1.5">
                  <label className="text-muted">Final CTA Headline</label>
                  <input
                    type="text"
                    value={contentForm.finalCtaHeadline}
                    onChange={(e) =>
                      setContentForm((f) => ({ ...f, finalCtaHeadline: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted">Final CTA Button Text</label>
                  <input
                    type="text"
                    value={contentForm.finalCtaButton}
                    onChange={(e) =>
                      setContentForm((f) => ({ ...f, finalCtaButton: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-muted">Final CTA Supporting Copy</label>
                  <textarea
                    rows={2}
                    value={contentForm.finalCtaCopy}
                    onChange={(e) =>
                      setContentForm((f) => ({ ...f, finalCtaCopy: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-5 text-xs">
              <h2 className="text-lg font-bold text-ink border-b border-hairline pb-3">
                About Page Editorial Sections
              </h2>
              <div className="space-y-1.5">
                <label className="text-muted">Agency Philosophy</label>
                <textarea
                  rows={4}
                  value={contentForm.aboutPhilosophy}
                  onChange={(e) =>
                    setContentForm((f) => ({ ...f, aboutPhilosophy: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Mission</label>
                <textarea
                  rows={3}
                  value={contentForm.aboutMission}
                  onChange={(e) => setContentForm((f) => ({ ...f, aboutMission: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Approach</label>
                <textarea
                  rows={4}
                  value={contentForm.aboutApproach}
                  onChange={(e) => setContentForm((f) => ({ ...f, aboutApproach: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Team Information</label>
                <textarea
                  rows={3}
                  value={contentForm.aboutTeam}
                  onChange={(e) => setContentForm((f) => ({ ...f, aboutTeam: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Brand Values (One value per line, format: Title — Description)</label>
                <textarea
                  rows={4}
                  value={contentForm.aboutValues}
                  onChange={(e) => setContentForm((f) => ({ ...f, aboutValues: e.target.value }))}
                  className={fieldClass}
                />
              </div>
            </div>
          )}

          {activeTab === 'footer' && (
            <div className="space-y-5 text-xs">
              <h2 className="text-lg font-bold text-ink border-b border-hairline pb-3">
                Footer Content
              </h2>
              <div className="space-y-1.5">
                <label className="text-muted">Footer Tagline</label>
                <textarea
                  rows={3}
                  value={contentForm.footerTagline}
                  onChange={(e) => setContentForm((f) => ({ ...f, footerTagline: e.target.value }))}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted">Copyright Notice</label>
                <input
                  type="text"
                  value={contentForm.footerCopyright}
                  onChange={(e) =>
                    setContentForm((f) => ({ ...f, footerCopyright: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-hairline flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-obsidian text-xs font-semibold hover:bg-gold-hover disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Publish Content Changes'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {servicesList.map((svc, idx) => (
            <div key={svc.id} className="bg-surface border border-hairline p-6 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-3">
                <h2 className="text-base font-bold text-ink">
                  {svc.number}. {svc.title}
                </h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={svc.published}
                      onChange={(e) => updateServiceField(idx, { published: e.target.checked })}
                      className="accent-[#F5C400]"
                    />
                    <span>Published</span>
                  </label>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveService(svc)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gold text-obsidian font-semibold hover:bg-gold-hover cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Service</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-muted">Service Title</label>
                  <input
                    type="text"
                    value={svc.title}
                    onChange={(e) => updateServiceField(idx, { title: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted">CTA Button Text</label>
                  <input
                    type="text"
                    value={svc.ctaText}
                    onChange={(e) => updateServiceField(idx, { ctaText: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-muted">Homepage Short Description</label>
                  <textarea
                    rows={2}
                    value={svc.shortDescription}
                    onChange={(e) => updateServiceField(idx, { shortDescription: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-muted">Full Description</label>
                  <textarea
                    rows={3}
                    value={svc.fullDescription}
                    onChange={(e) => updateServiceField(idx, { fullDescription: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-muted">Included Items (One per line)</label>
                  <textarea
                    rows={4}
                    value={svc.includedItems.join('\n')}
                    onChange={(e) =>
                      updateServiceField(idx, {
                        includedItems: e.target.value.split('\n').map((s) => s.trim()),
                      })
                    }
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted">Who It Is Suitable For</label>
                  <textarea
                    rows={2}
                    value={svc.suitableFor}
                    onChange={(e) => updateServiceField(idx, { suitableFor: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted">Business Value</label>
                  <textarea
                    rows={2}
                    value={svc.businessValue}
                    onChange={(e) => updateServiceField(idx, { businessValue: e.target.value })}
                    className={serviceFieldClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};
