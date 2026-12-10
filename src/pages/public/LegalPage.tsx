import React from 'react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useSiteData } from '../../context/SiteDataContext';
import { usePageMeta } from '../../lib/seo';

export const LegalPage: React.FC<{ mode: 'privacy' | 'terms' }> = ({ mode }) => {
  const { settings } = useSiteData();
  const isPrivacy = mode === 'privacy';

  usePageMeta({
    title: isPrivacy ? 'Privacy Policy — Gear 5' : 'Terms and Conditions — Gear 5',
    description: isPrivacy
      ? 'Gear 5 privacy policy covering enquiry data handling and confidentiality.'
      : 'Gear 5 website terms and conditions of use.',
  });

  return (
    <PublicLayout>
      <section className="max-w-4xl mx-auto px-6 py-14 lg:py-24 space-y-10">
        <header className="space-y-3 border-b border-subtle pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">Legal</p>
            <ThemeToggle />
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-ink">
            {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
          </h1>
          <p className="text-sm text-muted">Effective for {settings.agencyName || 'Gear 5'}</p>
        </header>

        {isPrivacy ? (
          <div className="space-y-6 text-sm sm:text-base text-muted leading-relaxed">
            <p>
              {settings.agencyName || 'Gear 5'} respects the confidentiality of prospective and active beauty brand partners. Information submitted through our enquiry form—including your name, personal email, brand name, optional website URL, optional advertising spend tier, and project notes—is used strictly to evaluate partnership fit and respond to your request.
            </p>
            <p>
              We do not sell, rent, or distribute enquiry records to third-party data brokers. Access to stored enquiry and client records is restricted to authenticated and authorized Gear 5 administrators.
            </p>
            <p>
              If you wish to request deletion or correction of an enquiry submitted through this site, please write to{' '}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-ink underline hover:text-accent-text"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-sm sm:text-base text-muted leading-relaxed">
            <p>
              By accessing the {settings.agencyName || 'Gear 5'} website, you agree to use its content solely for evaluating our creative strategy services. All strategic frameworks, sample demonstration layouts, and editorial copy remain the intellectual property of {settings.agencyName || 'Gear 5'}.
            </p>
            <p>
              Portfolio items explicitly labelled as demonstration concepts are illustrative examples of agency methodology and do not represent live client performance claims. Commercial engagements are governed exclusively by written master service agreements executed between {settings.agencyName || 'Gear 5'} and the client entity.
            </p>
            <p>
              Questions regarding these terms may be directed to{' '}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-ink underline hover:text-accent-text"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
