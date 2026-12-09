import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { Reveal } from '../../components/ui/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import { usePageMeta } from '../../lib/seo';

export const ServicesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { services } = useSiteData();

  const activeService = slug ? services.find((s) => s.slug === slug) : undefined;

  usePageMeta({
    title: activeService
      ? `${activeService.title} — Gear 5 Beauty Creative Strategy`
      : 'Services — Gear 5 Beauty Creative Strategy Agency',
    description: activeService
      ? activeService.shortDescription
      : 'Explore Gear 5 services: Creative Strategy, UGC Scripts, Static Ads, Video Scripts, and Ongoing Creative Strategy Retainers for 7–9 figure beauty brands.',
  });

  useEffect(() => {
    if (!slug) return;
    const el = document.getElementById(`service-${slug}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [slug, services]);

  return (
    <PublicLayout>
      <section className="border-b border-[#242424] bg-[#101010] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
            Services
          </p>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3ED] max-w-3xl leading-[1.08]">
            Specialist Creative Strategy Built for Scaling Beauty Brands
          </h1>
          <p className="text-base lg:text-lg text-[#A4A4A4] max-w-2xl leading-relaxed">
            Whether you need a foundational research sprint, high-converting UGC and video scripts, or an ongoing strategic partner, every engagement is designed around beauty consumer psychology and commercial scale.
          </p>

          {/* Quick Jump Tabs */}
          <div className="pt-4 flex flex-wrap gap-2">
            {services.map((service) => {
              const isSelected = slug === service.slug;
              return (
                <Link
                  key={service.id}
                  to={`/services/${service.slug}`}
                  className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#F5C400] text-[#101010] border-[#F5C400]'
                      : 'bg-[#191919] text-[#F5F3ED] border-[#282828] hover:border-[#F5C400]'
                  }`}
                >
                  {service.number}. {service.title}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#101010]">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20 space-y-12">
          {services.map((service) => {
            const isHighlighted = slug === service.slug;
            return (
              <Reveal key={service.id}>
                <article
                  id={`service-${service.slug}`}
                  className={`scroll-mt-24 border p-8 lg:p-12 transition-colors ${
                    isHighlighted
                      ? 'bg-[#191919] border-[#F5C400]'
                      : 'bg-[#191919] border-[#282828]'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-5 space-y-5">
                      <span className="font-mono text-xs text-[#F5C400] tracking-wider block">
                        Service {service.number}
                      </span>
                      <h2 className="text-2xl lg:text-3xl font-bold text-[#F5F3ED]">
                        {service.title}
                      </h2>
                      <p className="text-base text-[#A4A4A4] leading-relaxed">
                        {service.fullDescription}
                      </p>
                      <div className="pt-4">
                        <DiscoveryCallButton
                          variant="primary"
                          label={service.ctaText || 'Book a Discovery Call'}
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-8 border-t lg:border-t-0 lg:border-l border-[#282828] pt-8 lg:pt-0 lg:pl-10">
                      <div>
                        <h3 className="text-xs font-semibold tracking-wider uppercase text-[#F5C400] mb-4">
                          What Is Included
                        </h3>
                        <ul className="space-y-3">
                          {service.includedItems.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-[#F5F3ED]">
                              <Check className="w-4 h-4 text-[#F5C400] shrink-0 mt-1" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#282828]">
                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold tracking-wider uppercase text-[#A4A4A4]">
                            Who It Is Suitable For
                          </h3>
                          <p className="text-sm text-[#F5F3ED] leading-relaxed">
                            {service.suitableFor}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold tracking-wider uppercase text-[#A4A4A4]">
                            Business Value
                          </h3>
                          <p className="text-sm text-[#F5F3ED] leading-relaxed">
                            {service.businessValue}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}

          <div className="border border-[#282828] bg-[#191919] p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#F5F3ED]">
                Not sure which engagement fits your current growth stage?
              </h2>
              <p className="text-sm text-[#A4A4A4]">
                Share your brand context and we will recommend the highest-leverage starting point.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F5C400] text-[#101010] text-sm font-semibold hover:bg-[#FFCF1A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Discuss Your Brand</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
