import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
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
      <div className="max-w-5xl mx-auto px-6 py-16 lg:py-24 space-y-12">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-sm text-[#A4A4A4] hover:text-[#F5C400] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all work</span>
        </Link>

        {loading ? (
          <div className="h-96 bg-[#191919] border border-[#282828] animate-pulse" />
        ) : !project ? (
          <div className="border border-[#282828] bg-[#191919] p-12 space-y-4">
            <h1 className="text-2xl font-bold text-[#F5F3ED]">Project not found</h1>
            <p className="text-sm text-[#A4A4A4]">
              This project may be unpublished or removed by an administrator.
            </p>
            <Link
              to="/work"
              className="inline-block px-5 py-2.5 bg-[#F5C400] text-[#101010] text-sm font-semibold"
            >
              Return to Work Gallery
            </Link>
          </div>
        ) : (
          <article className="space-y-12">
            <header className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A4A4A4]">
                <span className="text-[#F5C400] font-medium">{project.industry}</span>
                <span aria-hidden="true">·</span>
                <span>{project.brandName}</span>
                {project.isDemonstration && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5F3ED]">Sample Demonstration Layout</span>
                  </>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3ED]">
                {project.title}
              </h1>
              <p className="text-base sm:text-lg text-[#A4A4A4] leading-relaxed max-w-3xl">
                {project.summary}
              </p>
            </header>

            <MediaFrame
              src={project.featuredImage}
              alt={`${project.title} — ${project.brandName}`}
              title={project.title}
              className="aspect-[16/9] border border-[#282828]"
              priority
            />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pt-4">
              <div className="md:col-span-4 space-y-6 bg-[#191919] border border-[#282828] p-7 h-fit">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400] mb-2">
                    Brand
                  </h2>
                  <p className="text-sm text-[#F5F3ED]">{project.brandName}</p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400] mb-2">
                    Industry
                  </h2>
                  <p className="text-sm text-[#F5F3ED]">{project.industry}</p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400] mb-2">
                    Services Provided
                  </h2>
                  <ul className="space-y-1 text-sm text-[#F5F3ED]">
                    {project.servicesProvided.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                {project.verifiedResults && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F5C400] mb-2">
                      Results & Verification
                    </h2>
                    <p className="text-sm text-[#A4A4A4] leading-relaxed">
                      {project.verifiedResults}
                    </p>
                  </div>
                )}
              </div>

              <div className="md:col-span-8 space-y-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-[#F5F3ED]">Strategic Overview</h2>
                  <p className="text-base text-[#A4A4A4] leading-relaxed whitespace-pre-line">
                    {project.description}
                  </p>
                </div>

                <div className="border-t border-[#282828] pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#F5F3ED]">
                      Exploring a similar creative direction?
                    </h3>
                    <p className="text-sm text-[#A4A4A4]">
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
