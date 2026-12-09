import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeExternalUrl } from '../../types/gear5';
import { DiscoveryCallButton } from '../ui/DiscoveryCallButton';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/work', label: 'Work' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings, siteContent, services } = useSiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logoImage = sanitizeExternalUrl(settings.logoImageUrl);
  const socialLinks = [
    { label: 'Instagram', url: sanitizeExternalUrl(settings.instagramUrl) },
    { label: 'LinkedIn', url: sanitizeExternalUrl(settings.linkedinUrl) },
    { label: 'TikTok', url: sanitizeExternalUrl(settings.tiktokUrl) },
    { label: 'X', url: sanitizeExternalUrl(settings.xUrl) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <div className="min-h-screen flex flex-col bg-[#101010] text-[#F5F3ED]">
      {/* Sticky Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#101010]/95 backdrop-blur-md border-b border-[#242424]">
        <div className="max-w-7xl mx-auto px-6 h-16 lg:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="text-lg lg:text-xl font-extrabold tracking-tight text-[#F5F3ED] whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            {logoImage ? (
              <img
                src={logoImage}
                alt={settings.agencyName || 'Gear 5'}
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain"
              />
            ) : (
              <span>{settings.logoText || settings.agencyName || 'GEAR 5'}</span>
            )}
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#F5C400] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-[#F5C400]'
                      : 'text-[#A4A4A4] hover:text-[#F5F3ED]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block">
              <DiscoveryCallButton variant="header" label="Book a Discovery Call" />
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-[#282828] text-[#F5F3ED] hover:border-[#F5C400] transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#242424] bg-[#101010] px-6 py-6 space-y-5">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `py-3 px-2 text-base font-medium border-b border-[#1E1E1E] transition-colors ${
                      isActive ? 'text-[#F5C400]' : 'text-[#F5F3ED] hover:text-[#F5C400]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-2">
              <DiscoveryCallButton
                variant="primary"
                label="Book a Discovery Call"
                className="w-full"
                onAfterClick={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#101010] border-t border-[#242424] pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#242424]">
            <div className="md:col-span-4 space-y-4">
              <Link to="/" className="text-xl font-extrabold tracking-tight text-[#F5F3ED] inline-block">
                {settings.logoText || settings.agencyName || 'GEAR 5'}
              </Link>
              <p className="text-sm text-[#A4A4A4] leading-relaxed max-w-sm">
                {siteContent.footerTagline}
              </p>
              <div className="pt-2 space-y-1.5 text-sm">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-[#F5F3ED] hover:text-[#F5C400] transition-colors block"
                >
                  {settings.contactEmail}
                </a>
                {settings.phoneNumber && (
                  <p className="text-[#A4A4A4] tabular-nums">{settings.phoneNumber}</p>
                )}
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-[#F5C400] uppercase">
                Navigation
              </h2>
              <ul className="space-y-2.5 text-sm text-[#A4A4A4]">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="hover:text-[#F5F3ED] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-[#F5C400] uppercase">
                Services
              </h2>
              <ul className="space-y-2.5 text-sm text-[#A4A4A4]">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services/${service.slug}`}
                      className="hover:text-[#F5F3ED] transition-colors"
                    >
                      {service.number}. {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-[#F5C400] uppercase">
                Connect
              </h2>
              {socialLinks.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-[#A4A4A4]">
                  {socialLinks.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#F5F3ED] transition-colors"
                      >
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#A4A4A4] leading-relaxed">
                  Reach our strategy team directly via the{' '}
                  <Link to="/contact" className="text-[#F5F3ED] underline hover:text-[#F5C400]">
                    contact form
                  </Link>
                  .
                </p>
              )}
              <div className="pt-2">
                <DiscoveryCallButton variant="outline" label="Book a Discovery Call" />
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A4A4A4]">
            <p>{siteContent.footerCopyright}</p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/privacy" className="hover:text-[#F5F3ED] transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-[#F5F3ED] transition-colors">
                Terms and Conditions
              </Link>
              <Link to="/admin" className="hover:text-[#F5F3ED] transition-colors">
                Admin Access
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
