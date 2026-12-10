import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import {
  AnimatedFocusWord,
  EditorialMarquee,
  ParallaxFrame,
  SpotlightCard,
} from '../../components/ui/MotionEffects';
import { Reveal } from '../../components/ui/Reveal';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useSiteData } from '../../context/SiteDataContext';
import {
  HERO_CAMPAIGN_IMAGE,
  POSITIONING_POINTS,
  PROCESS_STEPS,
  WHY_PILLARS,
} from '../../data/defaultContent';
import { usePageMeta } from '../../lib/seo';

const MARQUEE_DISCIPLINES = [
  'Beauty Creative Strategy',
  'Consumer Research Sprints',
  'UGC Ad Scripting',
  'Static Ad Architecture',
  'Direct-Response Video Scripts',
  'Creative Testing Frameworks',
  'Skincare · Haircare · Cosmetics',
];

export const HomePage: React.FC = () => {
  const { siteContent, services, portfolio } = useSiteData();
  const [activeProcessIndex, setActiveProcessIndex] = useState(0);

  usePageMeta({
    title: 'Gear 5 — Creative Strategy Agency for Beauty Brands',
    description:
      'We build research-driven creative strategies and high-performing ad concepts for ambitious 7–9 figure beauty brands ready to scale.',
  });

  return (
    <PublicLayout>
      {/* Section 2: Hero */}
      <section className="border-b border-subtle bg-canvas transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 pt-10 pb-16 lg:pt-14 lg:pb-24 space-y-10">
          {/* Eyebrow + Light/Dark Theme Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-5">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text flex flex-wrap items-center gap-2">
              <span>Creative Strategy for 7–9 Figure Beauty Brands</span>
              <span aria-hidden="true" className="text-muted">·</span>
              <AnimatedFocusWord words={['Skincare', 'Haircare', 'Cosmetics']} />
            </p>
            <ThemeToggle />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-10">
              <div className="space-y-6">
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-ink"
                >
                  {siteContent.heroHeadline}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="text-base lg:text-lg text-muted leading-relaxed max-w-xl"
                >
                  {siteContent.heroSupportingCopy}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <DiscoveryCallButton
                    variant="primary"
                    label={siteContent.heroPrimaryCta || 'Book a Discovery Call'}
                  />
                  <Link
                    to="/services"
                    className="group inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] border border-hairline bg-surface-elevated/40 text-sm font-medium text-ink hover:border-accent-border hover:text-accent-text transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{siteContent.heroSecondaryCta || 'Explore Our Services'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </div>

                <div className="pt-6 border-t border-subtle grid grid-cols-3 gap-6 text-xs text-muted">
                  <div>
                    <p className="text-ink font-semibold">Skincare</p>
                    <p className="mt-0.5">Clinical &amp; botanical</p>
                  </div>
                  <div>
                    <p className="text-ink font-semibold">Haircare</p>
                    <p className="mt-0.5">Treatment &amp; ritual</p>
                  </div>
                  <div>
                    <p className="text-ink font-semibold">Cosmetics</p>
                    <p className="mt-0.5">Colour &amp; complexion</p>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-full min-h-[340px] lg:min-h-[520px] border border-hairline overflow-hidden"
              >
                <ParallaxFrame className="w-full h-full min-h-[340px] lg:min-h-[520px]">
                  <MediaFrame
                    src={HERO_CAMPAIGN_IMAGE}
                    alt="Luxury skincare serum bottle and matte black vessel photographed under warm golden studio lighting"
                    title="Beauty Advertising Creative Direction"
                    className="w-full h-full min-h-[340px] lg:min-h-[520px]"
                    priority
                  />
                </ParallaxFrame>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 sm:p-8 pointer-events-none">
                  <p className="text-xs text-[#F5C400] font-medium">
                    Research · Buying Psychology · Performance Creative
                  </p>
                  <p className="text-sm text-[#F5F3ED] mt-1 max-w-md">
                    Built exclusively for established beauty brands scaling paid acquisition.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Marquee Strip */}
      <EditorialMarquee items={MARQUEE_DISCIPLINES} />

      {/* Section 3: Positioning */}
      <section className="border-b border-subtle bg-surface transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                  Strategic Positioning
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-ink leading-tight">
                  {siteContent.positioningHeadline}
                </h2>
                <p className="text-base text-muted leading-relaxed max-w-xl">
                  {siteContent.positioningCopy}
                </p>
              </div>

              <div className="lg:col-span-6 bg-surface-elevated dark:bg-canvas border border-hairline p-8 lg:p-10 transition-colors duration-300">
                <h3 className="text-sm font-semibold text-ink mb-6">
                  Where Creative Strategy Connects Research to Revenue
                </h3>
                <ul className="divide-y divide-subtle">
                  {POSITIONING_POINTS.map((point) => (
                    <li key={point} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                      <Check className="w-4 h-4 text-accent-text shrink-0 mt-1" />
                      <span className="text-sm sm:text-base text-ink leading-snug">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 4: Services Overview */}
      <section className="border-b border-subtle bg-canvas transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                  Capabilities
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-ink">
                  Five Specialist Creative Strategy Disciplines
                </h2>
              </div>
              <Link
                to="/services"
                className="group inline-flex items-center gap-2 text-sm font-medium text-accent-text hover:text-ink transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full service specifications</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {services.map((service, idx) => {
              const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
              return (
                <Reveal key={service.id} delay={idx * 0.04} className={spanClass}>
                  <SpotlightCard className="h-full bg-surface-elevated dark:bg-surface border border-hairline hover:border-accent-border/75 transition-colors duration-150">
                    <Link
                      to={`/services/${service.slug}`}
                      className="group relative z-10 h-full flex flex-col justify-between p-7 lg:p-8"
                    >
                      <div className="space-y-4">
                        <span className="font-mono text-xs text-accent-text tracking-wider block">
                          {service.number}
                        </span>
                        <h3 className="text-xl lg:text-2xl font-bold text-ink group-hover:text-accent-text transition-colors">
                          {service.number}. {service.title}
                        </h3>
                        <p className="text-sm text-muted leading-relaxed">
                          {service.shortDescription}
                        </p>
                      </div>
                      <div className="pt-8 mt-6 border-t border-subtle flex items-center justify-between text-xs font-medium text-ink group-hover:text-accent-text transition-colors">
                        <span>Explore service details</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </Link>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Why Gear 5 */}
      <section className="border-b border-subtle bg-surface transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                Why Gear 5
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-ink">
                {siteContent.whyHeadline}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-hairline border border-hairline">
            {WHY_PILLARS.map((pillar, idx) => (
              <Reveal
                key={pillar.number}
                delay={idx * 0.05}
                className="bg-surface-elevated dark:bg-canvas p-8 lg:p-10 space-y-4 transition-colors duration-300"
              >
                <span className="font-mono text-xs text-accent-text block">{pillar.number}</span>
                <h3 className="text-xl font-bold text-ink">{pillar.title}</h3>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  {pillar.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Interactive 4-Stage Process */}
      <section className="border-b border-subtle bg-canvas transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                  How We Work
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-ink">
                  A Repeatable Creative Strategy System
                </h2>
              </div>
              <p className="text-sm text-muted max-w-sm">
                Four structured stages from customer discovery through iterative creative evolution.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, idx) => {
              const isActive = activeProcessIndex === idx;
              return (
                <Reveal key={step.number} delay={idx * 0.05}>
                  <button
                    type="button"
                    onClick={() => setActiveProcessIndex(idx)}
                    onMouseEnter={() => setActiveProcessIndex(idx)}
                    className={`relative w-full text-left h-full border p-7 space-y-4 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-surface-elevated dark:bg-surface border-accent-border'
                        : 'bg-surface/60 dark:bg-surface/70 border-hairline hover:border-accent-border/50'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="process-active-bar"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-x-0 top-0 h-[2px] bg-gold"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-center justify-between border-b border-subtle pb-4">
                      <span className="font-mono text-sm font-semibold text-accent-text">
                        {step.number}
                      </span>
                      <span className="text-xs text-muted">Phase {idx + 1}</span>
                    </div>
                    <h3 className="text-xl font-bold text-ink">{step.title}</h3>
                    <p className="text-sm text-muted leading-relaxed">{step.description}</p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7: Work / Portfolio */}
      <section className="border-b border-subtle bg-surface transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-12">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                  Selected Concepts &amp; Work
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-ink">
                  Beauty Campaign Architecture
                </h2>
                <p className="text-sm text-muted">
                  Sample layouts and administrator-published projects illustrating Gear 5 creative frameworks.
                </p>
              </div>
              <Link
                to="/work"
                className="group inline-flex items-center gap-2 text-sm font-medium text-accent-text hover:text-ink transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse all work</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          {portfolio.length === 0 ? (
            <div className="border border-hairline bg-surface-elevated dark:bg-canvas p-12 text-center space-y-3">
              <p className="text-base font-medium text-ink">Portfolio showcase is being curated.</p>
              <p className="text-sm text-muted">
                Published projects added by Gear 5 administrators appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {portfolio.slice(0, 3).map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.05}>
                  <SpotlightCard className="h-full bg-surface-elevated dark:bg-canvas border border-hairline hover:border-accent-border/75 transition-colors">
                    <Link to={`/work/${project.id}`} className="group block h-full relative z-10">
                      <MediaFrame
                        src={project.featuredImage}
                        alt={`${project.title} — ${project.brandName}`}
                        title={project.title}
                        className="aspect-[4/3] border-b border-hairline"
                        imgClassName="group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                      <div className="p-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-muted">
                          <span className="text-accent-text font-medium">{project.industry}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {project.isDemonstration ? 'Demonstration Concept' : project.brandName}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-ink group-hover:text-accent-text transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-sm text-muted leading-relaxed line-clamp-3">
                          {project.summary}
                        </p>
                        <p className="pt-2 text-xs text-muted">
                          {project.servicesProvided.join(' · ')}
                        </p>
                      </div>
                    </Link>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 8: Final CTA */}
      <section className="bg-canvas transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <Reveal>
            <div className="border border-hairline bg-surface p-10 sm:p-14 lg:p-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
              <div className="space-y-4 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
                  Next Step
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-tight">
                  {siteContent.finalCtaHeadline}
                </h2>
                <p className="text-base sm:text-lg text-muted leading-relaxed">
                  {siteContent.finalCtaCopy}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
                <DiscoveryCallButton
                  variant="primary"
                  label={siteContent.finalCtaButton || 'Book Your Discovery Call'}
                />
                <Link
                  to="/contact"
                  className="text-sm text-muted hover:text-ink underline underline-offset-4 transition-colors"
                >
                  Or send a written brief
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
};
