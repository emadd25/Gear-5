import React from 'react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { ParallaxFrame, SpotlightCard } from '../../components/ui/MotionEffects';
import { Reveal } from '../../components/ui/Reveal';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useSiteData } from '../../context/SiteDataContext';
import { ABOUT_STUDIO_IMAGE } from '../../data/defaultContent';
import { usePageMeta } from '../../lib/seo';

export const AboutPage: React.FC = () => {
  const { siteContent } = useSiteData();

  usePageMeta({
    title: 'About Gear 5 — Beauty Creative Strategy Agency',
    description:
      'Learn about Gear 5, our philosophy, mission, research-led approach, and core values partnering with established beauty brands.',
  });

  const sections = [
    { number: '01', title: 'Agency Philosophy', body: siteContent.aboutPhilosophy },
    { number: '02', title: 'Mission', body: siteContent.aboutMission },
    { number: '03', title: 'Our Approach', body: siteContent.aboutApproach },
    { number: '04', title: 'Team & Partnership Model', body: siteContent.aboutTeam },
  ];

  const valuesList = siteContent.aboutValues
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean);

  return (
    <PublicLayout>
      <section className="border-b border-subtle bg-canvas py-14 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
              About Gear 5
            </p>
            <ThemeToggle />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
                A Specialist Creative Strategy Partner for Established Beauty Brands
              </h1>
              <p className="text-base lg:text-lg text-muted leading-relaxed">
                Gear 5 exists to bridge the gap between luxury beauty brand equity and disciplined direct-response advertising performance.
              </p>
              <div className="pt-2">
                <DiscoveryCallButton variant="primary" label="Book a Discovery Call" />
              </div>
            </div>

            <div className="lg:col-span-6">
              <ParallaxFrame className="aspect-[4/3] border border-hairline">
                <MediaFrame
                  src={ABOUT_STUDIO_IMAGE}
                  alt="Beauty packaging prototypes and editorial creative strategy layouts on a dark walnut studio table"
                  title="Gear 5 Strategy Atelier"
                  className="w-full h-full"
                  imgClassName="object-[18%_50%]"
                />
              </ParallaxFrame>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-subtle bg-surface py-20 lg:py-24 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {sections.map((section, idx) => (
            <Reveal key={section.number} delay={idx * 0.05}>
              <SpotlightCard className="h-full bg-surface-elevated dark:bg-canvas border border-hairline p-8 lg:p-10 space-y-4">
                <span className="font-mono text-xs text-accent-text block">{section.number}</span>
                <h2 className="text-2xl font-bold text-ink">{section.title}</h2>
                <p className="text-sm sm:text-base text-muted leading-relaxed whitespace-pre-line">
                  {section.body}
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-canvas py-20 lg:py-24 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
              05. Brand Values
            </p>
            <h2 className="text-3xl font-bold text-ink">Principles Guiding Every Brief</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valuesList.map((line, i) => {
              const [heading, ...rest] = line.split('—');
              const detail = rest.join('—').trim();
              return (
                <Reveal key={i} delay={i * 0.05}>
                  <SpotlightCard className="h-full bg-surface border border-hairline p-7 space-y-3">
                    <span className="font-mono text-xs text-accent-text">0{i + 1}</span>
                    <h3 className="text-lg font-bold text-ink">{heading.trim()}</h3>
                    {detail && <p className="text-sm text-muted leading-relaxed">{detail}</p>}
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
