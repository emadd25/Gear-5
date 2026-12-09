import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { Reveal } from '../../components/ui/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import {
  HERO_CAMPAIGN_IMAGE,
  POSITIONING_POINTS,
  PROCESS_STEPS,
  WHY_PILLARS,
} from '../../data/defaultContent';
import { usePageMeta } from '../../lib/seo';

export const HomePage: React.FC = () => {
  const { siteContent, services, portfolio } = useSiteData();

  usePageMeta({
    title: 'Gear 5 — Creative Strategy Agency for Beauty Brands',
    description:
      'We build research-driven creative strategies and high-performing ad concepts for ambitious 7–9 figure beauty brands ready to scale.',
  });

  return (
    <PublicLayout>
      {/* Section 2: Hero */}
      <section className="border-b border-[#242424] bg-[#101010]">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-10">
              <div className="space-y-6">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  Creative Strategy for 7–9 Figure Beauty Brands
                </p>
                <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#F5F3ED]">
                  {siteContent.heroHeadline}
                </h1>
                <p className="text-base lg:text-lg text-[#A4A4A4] leading-relaxed max-w-xl">
                  {siteContent.heroSupportingCopy}
                </p>
              </div>

              <div className="space-y-8">
                <div className="flex flex-wrap items-center gap-4">
                  <DiscoveryCallButton
                    variant="primary"
                    label={siteContent.heroPrimaryCta || 'Book a Discovery Call'}
                  />
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] border border-[#2E2E2E] text-sm font-medium text-[#F5F3ED] hover:border-[#F5C400] hover:text-[#F5C400] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{siteContent.heroSecondaryCta || 'Explore Our Services'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>

                <div className="pt-6 border-t border-[#242424] grid grid-cols-3 gap-6 text-xs text-[#A4A4A4]">
                  <div>
                    <p className="text-[#F5F3ED] font-semibold">Skincare</p>
                    <p className="mt-0.5">Clinical & botanical</p>
                  </div>
                  <div>
                    <p className="text-[#F5F3ED] font-semibold">Haircare</p>
                    <p className="mt-0.5">Treatment & ritual</p>
                  </div>
                  <div>
                    <p className="text-[#F5F3ED] font-semibold">Cosmetics</p>
                    <p className="mt-0.5">Colour & complexion</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] lg:min-h-[520px] border border-[#282828] overflow-hidden">
                <MediaFrame
                  src={HERO_CAMPAIGN_IMAGE}
                  alt="Luxury skincare serum bottle and matte black vessel photographed under warm golden studio lighting"
                  title="Beauty Advertising Creative Direction"
                  className="w-full h-full min-h-[340px] lg:min-h-[520px]"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 sm:p-8">
                  <p className="text-xs text-[#F5C400] font-medium">
                    Research · Buying Psychology · Performance Creative
                  </p>
                  <p className="text-sm text-[#F5F3ED] mt-1 max-w-md">
                    Built exclusively for established beauty brands scaling paid acquisition.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Positioning */}
      <section className="border-b border-[#242424] bg-[#191919]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  Strategic Positioning
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F3ED] leading-tight">
                  {siteContent.positioningHeadline}
                </h2>
                <p className="text-base text-[#A4A4A4] leading-relaxed max-w-xl">
                  {siteContent.positioningCopy}
                </p>
              </div>

              <div className="lg:col-span-6 bg-[#101010] border border-[#282828] p-8 lg:p-10">
                <h3 className="text-sm font-semibold text-[#F5F3ED] mb-6">
                  Where Creative Strategy Connects Research to Revenue
                </h3>
                <ul className="divide-y divide-[#242424]">
                  {POSITIONING_POINTS.map((point) => (
                    <li key={point} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                      <Check className="w-4 h-4 text-[#F5C400] shrink-0 mt-1" />
                      <span className="text-sm sm:text-base text-[#F5F3ED] leading-snug">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 4: Services Overview */}
      <section className="border-b border-[#242424] bg-[#101010]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  Capabilities
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F3ED]">
                  Five Specialist Creative Strategy Disciplines
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#F5C400] hover:text-[#FFCF1A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full service specifications</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {services.map((service, idx) => {
              const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
              return (
                <Reveal key={service.id} delay={idx * 0.04} className={spanClass}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="group h-full flex flex-col justify-between bg-[#191919] border border-[#282828] hover:border-[#F5C400]/70 p-7 lg:p-8 transition-colors duration-150"
                  >
                    <div className="space-y-4">
                      <span className="font-mono text-xs text-[#F5C400] tracking-wider block">
                        {service.number}
                      </span>
                      <h3 className="text-xl lg:text-2xl font-bold text-[#F5F3ED] group-hover:text-[#F5C400] transition-colors">
                        {service.number}. {service.title}
                      </h3>
                      <p className="text-sm text-[#A4A4A4] leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>
                    <div className="pt-8 mt-6 border-t border-[#262626] flex items-center justify-between text-xs font-medium text-[#F5F3ED] group-hover:text-[#F5C400] transition-colors">
                      <span>Explore service details</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Why Gear 5 */}
      <section className="border-b border-[#242424] bg-[#191919]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                Why Gear 5
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F3ED]">
                {siteContent.whyHeadline}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#282828] border border-[#282828]">
            {WHY_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.number} delay={idx * 0.05} className="bg-[#101010] p-8 lg:p-10 space-y-4">
                <span className="font-mono text-xs text-[#F5C400] block">{pillar.number}</span>
                <h3 className="text-xl font-bold text-[#F5F3ED]">{pillar.title}</h3>
                <p className="text-sm sm:text-base text-[#A4A4A4] leading-relaxed">
                  {pillar.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Process */}
      <section className="border-b border-[#242424] bg-[#101010]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  How We Work
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F3ED]">
                  A Repeatable Creative Strategy System
                </h2>
              </div>
              <p className="text-sm text-[#A4A4A4] max-w-sm">
                Four structured stages from customer discovery through iterative creative evolution.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.05}>
                <div className="h-full bg-[#191919] border border-[#282828] p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#262626] pb-4">
                    <span className="font-mono text-sm font-semibold text-[#F5C400]">
                      {step.number}
                    </span>
                    <span className="text-xs text-[#A4A4A4]">Phase {idx + 1}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#F5F3ED]">{step.title}</h3>
                  <p className="text-sm text-[#A4A4A4] leading-relaxed">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Work / Portfolio */}
      <section className="border-b border-[#242424] bg-[#191919]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 space-y-12">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  Selected Concepts & Work
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F3ED]">
                  Beauty Campaign Architecture
                </h2>
                <p className="text-sm text-[#A4A4A4]">
                  Sample layouts and administrator-published projects illustrating Gear 5 creative frameworks.
                </p>
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#F5C400] hover:text-[#FFCF1A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse all work</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          {portfolio.length === 0 ? (
            <div className="border border-[#282828] bg-[#101010] p-12 text-center space-y-3">
              <p className="text-base font-medium text-[#F5F3ED]">Portfolio showcase is being curated.</p>
              <p className="text-sm text-[#A4A4A4]">
                Published projects added by Gear 5 administrators appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {portfolio.slice(0, 3).map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.05}>
                  <Link
                    to={`/work/${project.id}`}
                    className="group block h-full bg-[#101010] border border-[#282828] hover:border-[#F5C400]/70 transition-colors"
                  >
                    <MediaFrame
                      src={project.featuredImage}
                      alt={`${project.title} — ${project.brandName}`}
                      title={project.title}
                      className="aspect-[4/3] border-b border-[#282828]"
                      imgClassName="group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-[#A4A4A4]">
                        <span className="text-[#F5C400]">{project.industry}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {project.isDemonstration ? 'Demonstration Concept' : project.brandName}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#F5F3ED] group-hover:text-[#F5C400] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#A4A4A4] leading-relaxed line-clamp-3">
                        {project.summary}
                      </p>
                      <p className="pt-2 text-xs text-[#A4A4A4]">
                        {project.servicesProvided.join(' · ')}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 8: Final CTA */}
      <section className="bg-[#101010]">
        <div className="max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <Reveal>
            <div className="border border-[#282828] bg-[#191919] p-10 sm:p-14 lg:p-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
              <div className="space-y-4 max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
                  Next Step
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3ED] leading-tight">
                  {siteContent.finalCtaHeadline}
                </h2>
                <p className="text-base sm:text-lg text-[#A4A4A4] leading-relaxed">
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
                  className="text-sm text-[#A4A4A4] hover:text-[#F5F3ED] underline underline-offset-4 transition-colors"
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
