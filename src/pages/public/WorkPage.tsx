import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { SpotlightCard } from '../../components/ui/MotionEffects';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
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
      <section className="border-b border-subtle bg-canvas py-14 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">Work</p>
            <ThemeToggle />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-ink max-w-3xl">
            Creative Architecture &amp; Campaign Showcases
          </h1>
          <p className="text-base lg:text-lg text-muted max-w-2xl leading-relaxed">
            Explore published case work and clearly labelled demonstration concepts showing how Gear 5 translates beauty buyer research into high-performing ad systems.
          </p>

          {industries.length > 1 && (
            <div className="pt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by industry">
              {industries.map((ind) => {
                const active = selectedIndustry === ind;
                return (
                  <button
                    key={ind}
                    type="button"
                    onClick={() => setSelectedIndustry(ind)}
                    className={`relative px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-obsidian border-gold font-semibold'
                        : 'bg-surface text-ink border-hairline hover:border-accent-border'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="work-filter-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-gold"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{ind}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-canvas py-16 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((n) => (
                <div key={n} className="bg-surface border border-hairline h-96 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-hairline bg-surface p-12 text-center space-y-4">
              <h2 className="text-xl font-bold text-ink">No published projects in this category yet.</h2>
              <p className="text-sm text-muted">
                Select another category or reach out to review relevant campaign samples on a discovery call.
              </p>
              <div className="pt-2">
                <DiscoveryCallButton variant="primary" label="Book a Discovery Call" />
              </div>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {filtered.map((project) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SpotlightCard className="h-full bg-surface-elevated dark:bg-surface border border-hairline hover:border-accent-border/75 transition-colors">
                      <Link to={`/work/${project.id}`} className="group flex flex-col h-full relative z-10">
                        <MediaFrame
                          src={project.featuredImage}
                          alt={`${project.title} — ${project.brandName}`}
                          title={project.title}
                          className="aspect-[4/3] border-b border-hairline"
                          imgClassName="group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        />
                        <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-xs text-muted">
                              <span className="text-accent-text font-medium">{project.industry}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {project.isDemonstration ? 'Demonstration Concept' : project.brandName}
                              </span>
                            </div>
                            <h2 className="text-xl font-bold text-ink group-hover:text-accent-text transition-colors">
                              {project.title}
                            </h2>
                            <p className="text-sm text-muted leading-relaxed">{project.summary}</p>
                          </div>
                          <div className="pt-4 border-t border-subtle flex items-center justify-between text-xs text-ink group-hover:text-accent-text transition-colors">
                            <span className="truncate pr-3">{project.servicesProvided.join(' · ')}</span>
                            <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                        </div>
                      </Link>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};
