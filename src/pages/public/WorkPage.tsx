import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { Reveal } from '../../components/ui/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import { usePageMeta } from '../../lib/seo';

export const WorkPage: React.FC = () => {
  const { portfolio, loading } = useSiteData();
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');

  usePageMeta({
    title: 'Work — Gear 5 Beauty Creative Strategy Portfolio',
    description:
      'Explore Gear 5 portfolio projects and demonstration campaign concepts across skincare, haircare, and cosmetics.',
  });

  const industries = useMemo(() => {
    const set = new Set<string>();
    portfolio.forEach((p) => {
      if (p.industry) set.add(p.industry);
    });
    return ['All', ...Array.from(set)];
  }, [portfolio]);

  const filtered = useMemo(() => {
    if (selectedIndustry === 'All') return portfolio;
    return portfolio.filter((p) => p.industry === selectedIndustry);
  }, [portfolio, selectedIndustry]);

  return (
    <PublicLayout>
      <section className="border-b border-[#242424] bg-[#101010] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">Work</p>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3ED] max-w-3xl">
            Creative Architecture & Campaign Showcases
          </h1>
          <p className="text-base lg:text-lg text-[#A4A4A4] max-w-2xl leading-relaxed">
            Explore published case work and clearly labelled demonstration concepts showing how Gear 5 translates beauty buyer research into high-performing ad systems.
          </p>

          {industries.length > 1 && (
            <div className="pt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by industry">
              {industries.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setSelectedIndustry(ind)}
                  className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedIndustry === ind
                      ? 'bg-[#F5C400] text-[#101010] border-[#F5C400]'
                      : 'bg-[#191919] text-[#F5F3ED] border-[#282828] hover:border-[#F5C400]'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#101010] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((n) => (
                <div key={n} className="bg-[#191919] border border-[#282828] h-96 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-[#282828] bg-[#191919] p-12 text-center space-y-4">
              <h2 className="text-xl font-bold text-[#F5F3ED]">No published projects in this category yet.</h2>
              <p className="text-sm text-[#A4A4A4]">
                Select another category or reach out to review relevant campaign samples on a discovery call.
              </p>
              <div className="pt-2">
                <DiscoveryCallButton variant="primary" label="Book a Discovery Call" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.04}>
                  <Link
                    to={`/work/${project.id}`}
                    className="group flex flex-col h-full bg-[#191919] border border-[#282828] hover:border-[#F5C400]/70 transition-colors"
                  >
                    <MediaFrame
                      src={project.featuredImage}
                      alt={`${project.title} — ${project.brandName}`}
                      title={project.title}
                      className="aspect-[4/3] border-b border-[#282828]"
                      imgClassName="group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#A4A4A4]">
                          <span className="text-[#F5C400]">{project.industry}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {project.isDemonstration ? 'Demonstration Concept' : project.brandName}
                          </span>
                        </div>
                        <h2 className="text-xl font-bold text-[#F5F3ED] group-hover:text-[#F5C400] transition-colors">
                          {project.title}
                        </h2>
                        <p className="text-sm text-[#A4A4A4] leading-relaxed">{project.summary}</p>
                      </div>
                      <div className="pt-4 border-t border-[#262626] flex items-center justify-between text-xs text-[#F5F3ED] group-hover:text-[#F5C400]">
                        <span className="truncate pr-3">{project.servicesProvided.join(' · ')}</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};
