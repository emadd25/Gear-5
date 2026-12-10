import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Mail, Phone } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useToast } from '../../components/ui/ToastProvider';
import { useSiteData } from '../../context/SiteDataContext';
import { submitPublicLead } from '../../lib/firestoreApi';
import { usePageMeta } from '../../lib/seo';
import { isValidHttpUrl, sanitizeExternalUrl, VALIDATION } from '../../types/gear5';

const AD_SPEND_OPTIONS = [
  'Prefer not to say',
  '$10k – $30k / month',
  '$30k – $75k / month',
  '$75k – $150k / month',
  '$150k – $300k / month',
  '$300k+ / month',
];

const RECENT_SUBMISSION_KEY = 'g5_last_lead_submission';

export const ContactPage: React.FC = () => {
  const { settings, services } = useSiteData();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const isDiscoveryIntent = searchParams.get('intent') === 'discovery-call';

  usePageMeta({
    title: 'Contact & Book a Discovery Call — Gear 5',
    description:
      'Book a discovery call or submit a creative strategy enquiry for your beauty brand with Gear 5.',
  });

  const serviceOptions = useMemo(
    () => [
      ...services.map((s) => s.title),
      'Full Creative Audit & Multi-Service Partnership',
    ],
    [services]
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brand, setBrand] = useState('');
  const [website, setWebsite] = useState('');
  const [adSpend, setAdSpend] = useState('');
  const [requestedService, setRequestedService] = useState(serviceOptions[0] || 'Creative Strategy');
  const [message, setMessage] = useState('');
  // Honeypot spam trap field (kept off-screen, never visible to real visitors)
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const bookingUrl = sanitizeExternalUrl(settings.calendlyUrl);
  const socialLinks = [
    { label: 'Instagram', url: sanitizeExternalUrl(settings.instagramUrl) },
    { label: 'LinkedIn', url: sanitizeExternalUrl(settings.linkedinUrl) },
    { label: 'TikTok', url: sanitizeExternalUrl(settings.tiktokUrl) },
    { label: 'X', url: sanitizeExternalUrl(settings.xUrl) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!VALIDATION.EMAIL_REGEX.test(email.trim())) next.email = 'Please enter a valid personal email.';
    if (!brand.trim()) next.brand = 'Please enter your brand name.';
    if (website.trim() && !isValidHttpUrl(website.trim())) {
      next.website = 'Please enter a valid brand website URL (e.g. https://yourbrand.com).';
    }
    if (!requestedService.trim()) next.requestedService = 'Please select what your brand needs help with.';
    if (message.trim().length < 10) {
      next.message = 'Please share a brief overview of your goals (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Silent rejection if automated bot fills honeypot
    if (honeypot.trim() !== '') {
      setSubmittedId('received');
      return;
    }

    if (!validate()) {
      showToast('Please review the highlighted fields before submitting.', 'error');
      return;
    }

    // Client-side duplicate & rate-limit check (60s cooldown for identical email/brand)
    const fingerprint = `${email.trim().toLowerCase()}|${brand.trim().toLowerCase()}`;
    try {
      const raw = sessionStorage.getItem(RECENT_SUBMISSION_KEY);
      if (raw) {
        const prev = JSON.parse(raw) as { fingerprint: string; ts: number };
        if (prev.fingerprint === fingerprint && Date.now() - prev.ts < 60_000) {
          showToast(
            'Your enquiry was already received moments ago. Our team will be in touch shortly.',
            'error'
          );
          return;
        }
      }
    } catch {
      // ignore storage availability errors
    }

    setSubmitting(true);
    try {
      const trimmedWebsite = website.trim();
      const normalizedWebsite = trimmedWebsite
        ? trimmedWebsite.startsWith('http://') || trimmedWebsite.startsWith('https://')
          ? trimmedWebsite
          : `https://${trimmedWebsite}`
        : '';

      const leadId = await submitPublicLead({
        name,
        email,
        brand,
        website: normalizedWebsite,
        adSpend: adSpend || 'Not specified',
        requestedService,
        message,
      });

      try {
        sessionStorage.setItem(
          RECENT_SUBMISSION_KEY,
          JSON.stringify({ fingerprint, ts: Date.now() })
        );
      } catch {
        // ignore
      }

      setSubmittedId(leadId);
      showToast('Enquiry received. Thank you for reaching out to Gear 5.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit enquiry right now. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-canvas border border-hairline px-4 py-3 text-sm text-ink placeholder:text-placeholder focus:border-accent-border focus:outline-none transition-colors';

  return (
    <PublicLayout>
      <section className="border-b border-subtle bg-canvas py-14 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
            <p className="text-xs font-medium tracking-widest uppercase text-accent-text">
              Contact &amp; Discovery Calls
            </p>
            <ThemeToggle />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
            {/* Left Column: Discovery Call + Direct Contact */}
            <div className="lg:col-span-5 space-y-10">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
                  Let&apos;s Discuss Your Next Creative Phase
                </h1>
                <p className="text-base text-muted leading-relaxed">
                  We partner with established 7–9 figure beauty brands ready to elevate ad creative through rigorous customer research and strategic storytelling.
                </p>
              </div>

              {/* Configurable Discovery Call Booking Card */}
              <div
                className={`bg-surface border p-7 space-y-4 ${
                  isDiscoveryIntent ? 'border-accent-border' : 'border-hairline'
                }`}
              >
                <h2 className="text-lg font-bold text-ink">Discovery Call Booking</h2>
                {bookingUrl ? (
                  <>
                    <p className="text-sm text-muted leading-relaxed">
                      Select a time directly on our strategy calendar to review your current creative pipeline and upcoming launches.
                    </p>
                    <a
                      href={bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors"
                    >
                      <span>Schedule on Calendar</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted leading-relaxed">
                      {settings.fallbackBookingNote ||
                        'Submit your brand brief using the enquiry form and our team will coordinate a discovery call time with you directly.'}
                    </p>
                    <a
                      href="#enquiry-form"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-accent-border text-accent-text text-sm font-semibold hover:bg-gold hover:text-obsidian transition-colors"
                    >
                      <span>Complete Enquiry Form</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </>
                )}
              </div>

              {/* Direct Business Details */}
              <div className="space-y-4 pt-2 border-t border-subtle">
                <h2 className="text-xs font-semibold tracking-wider uppercase text-accent-text">
                  Direct Contact
                </h2>
                <div className="space-y-3 text-sm">
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center gap-3 text-ink hover:text-accent-text transition-colors"
                  >
                    <Mail className="w-4 h-4 text-accent-text" />
                    <span>{settings.contactEmail}</span>
                  </a>
                  {settings.phoneNumber && (
                    <p className="flex items-center gap-3 text-muted tabular-nums">
                      <Phone className="w-4 h-4 text-accent-text" />
                      <span>{settings.phoneNumber}</span>
                    </p>
                  )}
                </div>

                {socialLinks.length > 0 && (
                  <div className="pt-4 space-y-2">
                    <p className="text-xs font-semibold tracking-wider uppercase text-muted">
                      Social Channels
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm">
                      {socialLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink hover:text-accent-text underline underline-offset-4 transition-colors"
                        >
                          {item.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Lead Enquiry Form */}
            <div id="enquiry-form" className="lg:col-span-7 bg-surface border border-hairline p-8 lg:p-12">
              {submittedId ? (
                <div className="py-12 space-y-6">
                  <div className="w-12 h-12 bg-gold/15 border border-accent-border flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-accent-text" />
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-2xl lg:text-3xl font-bold text-ink">Enquiry Received</h2>
                    <p className="text-base text-muted leading-relaxed max-w-lg">
                      Thank you, {name || 'partner'}. We have recorded your brief for{' '}
                      <span className="text-ink font-medium">{brand}</span> and will review your brief and creative goals prior to following up at{' '}
                      <span className="text-ink">{email}</span>.
                    </p>
                  </div>
                  {bookingUrl && (
                    <div className="pt-2">
                      <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors"
                      >
                        <span>Select a Discovery Call Time</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                  <div className="pt-4 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedId(null);
                        setMessage('');
                      }}
                      className="text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="space-y-1.5 pb-4 border-b border-hairline">
                    <h2 className="text-2xl font-bold text-ink">Brand Enquiry Brief</h2>
                    <p className="text-sm text-muted">
                      Complete the fields below so our strategists can prepare for your conversation.
                    </p>
                  </div>

                  {/* Honeypot anti-spam trap */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="company-fax">Company Fax</label>
                    <input
                      id="company-fax"
                      name="companyFax"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="lead-name" className="block text-xs font-medium text-ink">
                        Full Name *
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        required
                        maxLength={VALIDATION.MAX_NAME}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className={inputClass}
                      />
                      {errors.name && <p className="text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="lead-email" className="block text-xs font-medium text-ink">
                        Personal Email *
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        required
                        maxLength={VALIDATION.MAX_EMAIL}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex.morgan@email.com"
                        className={inputClass}
                      />
                      {errors.email && <p className="text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="lead-brand" className="block text-xs font-medium text-ink">
                        Brand Name *
                      </label>
                      <input
                        id="lead-brand"
                        type="text"
                        required
                        maxLength={VALIDATION.MAX_BRAND}
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="Botanical Lab"
                        className={inputClass}
                      />
                      {errors.brand && <p className="text-xs text-red-600 dark:text-red-400">{errors.brand}</p>}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="lead-website" className="block text-xs font-medium text-ink">
                        Website URL (Optional)
                      </label>
                      <input
                        id="lead-website"
                        type="url"
                        maxLength={VALIDATION.MAX_WEBSITE}
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://brandname.com"
                        className={inputClass}
                      />
                      {errors.website && <p className="text-xs text-red-600 dark:text-red-400">{errors.website}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="lead-spend" className="block text-xs font-medium text-ink">
                        Monthly Advertising Spend (Optional)
                      </label>
                      <select
                        id="lead-spend"
                        value={adSpend}
                        onChange={(e) => setAdSpend(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select monthly ad spend</option>
                        {AD_SPEND_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="lead-service" className="block text-xs font-medium text-ink">
                        What Does the Brand Need Help With? *
                      </label>
                      <select
                        id="lead-service"
                        required
                        value={requestedService}
                        onChange={(e) => setRequestedService(e.target.value)}
                        className={inputClass}
                      >
                        {serviceOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.requestedService && (
                        <p className="text-xs text-red-600 dark:text-red-400">{errors.requestedService}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="lead-message" className="block text-xs font-medium text-ink">
                      Additional Information *
                    </label>
                    <textarea
                      id="lead-message"
                      rows={5}
                      required
                      maxLength={VALIDATION.MAX_MESSAGE}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your hero products, primary acquisition channels, and current creative bottlenecks..."
                      className={`${inputClass} resize-y`}
                    />
                    {errors.message && <p className="text-xs text-red-600 dark:text-red-400">{errors.message}</p>}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-muted">
                      All enquiries are stored confidentially for internal Gear 5 review.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-3.5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {submitting ? 'Submitting Brief...' : 'Submit Enquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
