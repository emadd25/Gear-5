import React from 'react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DiscoveryCallButton } from '../../components/ui/DiscoveryCallButton';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { Reveal } from '../../components/ui/Reveal';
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
      <section className="border-b border-[#242424] bg-[#101010] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
              About Gear 5
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3ED] leading-[1.08]">
              A Specialist Creative Strategy Partner for Established Beauty Brands
            </h1>
            <p className="text-base lg:text-lg text-[#A4A4A4] leading-relaxed">
              Gear 5 exists to bridge the gap between luxury beauty brand equity and disciplined direct-response advertising performance.
            </p>
            <div className="pt-2">
              <DiscoveryCallButton variant="primary" label="Book a Discovery Call" />
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={ABOUT_STUDIO_IMAGE}
              alt="Beauty packaging prototypes and editorial creative strategy layouts on a dark walnut studio table"
              title="Gear 5 Strategy Atelier"
              className="aspect-[4/3] border border-[#282828]"
              imgClassName="object-[18%_50%]"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-[#242424] bg-[#191919] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {sections.map((section, idx) => (
            <Reveal key={section.number} delay={idx * 0.05}>
              <div className="h-full bg-[#101010] border border-[#282828] p-8 lg:p-10 space-y-4">
                <span className="font-mono text-xs text-[#F5C400] block">{section.number}</span>
                <h2 className="text-2xl font-bold text-[#F5F3ED]">{section.title}</h2>
                <p className="text-sm sm:text-base text-[#A4A4A4] leading-relaxed whitespace-pre-line">
                  {section.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-[#101010] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-widest uppercase text-[#F5C400]">
              05. Brand Values
            </p>
            <h2 className="text-3xl font-bold text-[#F5F3ED]">Principles Guiding Every Brief</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valuesList.map((line, i) => {
              const [heading, ...rest] = line.split('—');
              const detail = rest.join('—').trim();
              return (
                <div key={i} className="bg-[#191919] border border-[#282828] p-7 space-y-3">
                  <span className="font-mono text-xs text-[#F5C400]">0{i + 1}</span>
                  <h3 className="text-lg font-bold text-[#F5F3ED]">{heading.trim()}</h3>
                  {detail && <p className="text-sm text-[#A4A4A4] leading-relaxed">{detail}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
