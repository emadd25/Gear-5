import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useSiteData } from '../../context/SiteDataContext';
import { usePageMeta } from '../../lib/seo';

export const WorkDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { portfolio, loading } = useSiteData();

  const project = portfolio.find((p) => p.id === id);

  usePageMeta({
    title: project ? `${project.title} — Gear 5 Work` : 'Project — Gear 5 Work',
    description: project ? project.summary : 'Gear 5 creative strategy portfolio project.',
  });

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-6 py-12 lg:py-20 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent-text transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all work</span>
          </Link>
          <ThemeToggle />
        </div>

        {loading ? (
          <div className="h-96 bg-surface border border-hairline animate-pulse" />
        ) : !project ? (
          <div className="border border-hairline bg-surface p-12 space-y-4">
            <h1 className="text-2xl font-bold text-ink">Project not found</h1>
            <p className="text-sm text-muted">
              This project may be unpublished or removed by an administrator.
            </p>
            <Link
              to="/work"
              className="inline-block px-5 py-2.5 bg-gold text-obsidian text-sm font-semibold"
            >
              Return to Work Gallery
            </Link>
          </div>
        ) : (
          <article className="space-y-12">
            <header className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted">
                <span className="text-accent-text font-medium">{project.industry}</span>
                <span aria-hidden="true">·</span>
                <span>{project.brandName}</span>
                {project.isDemonstration && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-ink">Sample Demonstration Layout</span>
                  </>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink">
                {project.title}
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-3xl">
                {project.summary}
              </p>
            </header>

            <MediaFrame
              src={project.featuredImage}
              alt={`${project.title} — ${project.brandName}`}
              title={project.title}
              className="aspect-[16/9] border border-hairline"
              priority
            />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pt-4">
              <div className="md:col-span-4 space-y-6 bg-surface border border-hairline p-7 h-fit">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-text mb-2">
                    Brand
                  </h2>
                  <p className="text-sm text-ink">{project.brandName}</p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-text mb-2">
                    Industry
                  </h2>
                  <p className="text-sm text-ink">{project.industry}</p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-text mb-2">
                    Services Provided
                  </h2>
                  <ul className="space-y-1 text-sm text-ink">
                    {project.servicesProvided.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                {project.verifiedResults && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-text mb-2">
                      Results &amp; Verification
                    </h2>
                    <p className="text-sm text-muted leading-relaxed">
                      {project.verifiedResults}
                    </p>
                  </div>
                )}
              </div>

              <div className="md:col-span-8 space-y-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-ink">Strategic Overview</h2>
                  <p className="text-base text-muted leading-relaxed whitespace-pre-line">
                    {project.description}
                  </p>
                </div>

                <div className="border-t border-hairline pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-ink">
                      Exploring a similar creative direction?
                    </h3>
                    <p className="text-sm text-muted">
                      Book a discovery call to discuss your brand and current creative pipeline.
                    </p>
                  </div>
                  <DiscoveryCallButton variant="primary" label="Book a Discovery Call" />
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </PublicLayout>
  );
};
