import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeExternalUrl } from '../../types/gear5';

interface DiscoveryCallButtonProps {
  label?: string;
  variant?: 'primary' | 'outline' | 'header';
  className?: string;
  onAfterClick?: () => void;
}

export const DiscoveryCallButton: React.FC<DiscoveryCallButtonProps> = ({
  label = 'Book a Discovery Call',
  variant = 'primary',
  className = '',
  onAfterClick,
}) => {
  const { settings } = useSiteData();
  const bookingUrl = sanitizeExternalUrl(settings.calendlyUrl);

  const baseStyles =
    'group inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer';

  const variantStyles = {
    primary: 'bg-gold text-obsidian hover:bg-gold-hover px-6 py-3.5 text-sm min-h-[44px]',
    outline:
      'border border-accent-border text-accent-text hover:bg-gold hover:text-obsidian hover:border-gold px-6 py-3.5 text-sm min-h-[44px]',
    header: 'bg-gold text-obsidian hover:bg-gold-hover px-4 py-2.5 text-xs tracking-wide min-h-[40px]',
  }[variant];

  const icon = (
    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
  );

  if (bookingUrl) {
    return (
      <a
        href={bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onAfterClick}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        <span>{label}</span>
        {icon}
      </a>
    );
  }

  return (
    <Link
      to="/contact?intent=discovery-call"
      onClick={onAfterClick}
      className={`${baseStyles} ${variantStyles} ${className}`}
    >
      <span>{label}</span>
      {icon}
    </Link>
  );
};
