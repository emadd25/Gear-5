export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'CAD';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Discovery Call Booked'
  | 'Proposal Sent'
  | 'Won'
  | 'Lost';

export type ClientStatus = 'Prospect' | 'Active' | 'Paused' | 'Completed' | 'Archived';

export type ProjectStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Under Review'
  | 'Completed'
  | 'On Hold';

export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue';
export type PaymentMethod = 'Bank Transfer' | 'Wire' | 'ACH' | 'Card' | 'Check' | 'Other';
export type InvoiceStatus = 'Draft' | 'Pending' | 'Paid' | 'Overdue';
export type PortfolioStatus = 'Published' | 'Draft';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Discovery Call Booked',
  'Proposal Sent',
  'Won',
  'Lost',
];

export const CLIENT_STATUSES: ClientStatus[] = [
  'Prospect',
  'Active',
  'Paused',
  'Completed',
  'Archived',
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Not Started',
  'In Progress',
  'Under Review',
  'Completed',
  'On Hold',
];

export const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending', 'Overdue'];
export const PAYMENT_METHODS: PaymentMethod[] = [
  'Bank Transfer',
  'Wire',
  'ACH',
  'Card',
  'Check',
  'Other',
];
export const INVOICE_STATUSES: InvoiceStatus[] = ['Draft', 'Pending', 'Paid', 'Overdue'];
export const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'AUD', 'CAD'];

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
 */
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  SLUG_REGEX: /^[a-z0-9-]+$/,
  MAX_NAME: 120,
  MAX_EMAIL: 254,
  MAX_BRAND: 120,
  MAX_COMPANY: 160,
  MAX_WEBSITE: 300,
  MAX_AD_SPEND: 80,
  MAX_SERVICE: 120,
  MAX_MESSAGE: 4000,
  MAX_NOTES: 5000,
  MAX_TITLE: 180,
  MAX_SUMMARY: 500,
  MAX_DESCRIPTION: 4000,
  MAX_MONEY_CENTS: 1_000_000_000,
} as const;

export interface AdminUser {
  id: string;
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  brand: string;
  website?: string;
  adSpend?: string;
  requestedService: string;
  message: string;
  status: LeadStatus;
  internalNotes: string;
  followUpDate?: string;
  discoveryCallBooked: boolean;
  source?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientRecord {
  id: string;
  contactPerson: string;
  businessEmail: string;
  companyName: string;
  website?: string;
  servicesPurchased?: string[];
  status: ClientStatus;
  startDate?: string;
  contractEndDate?: string;
  monthlyRetainerCents: number;
  currency: CurrencyCode;
  internalNotes?: string;
  leadId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectRecord {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  deadline?: string;
  valueCents: number;
  currency: CurrencyCode;
  deliverables?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  clientId: string;
  clientName: string;
  projectId?: string;
  invoiceNumber?: string;
  amountCents: number;
  currency: CurrencyCode;
  paymentDate: string;
  dueDate?: string;
  paymentMethod: PaymentMethod;
  reference?: string;
  status: PaymentStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  projectId?: string;
  amountCents: number;
  currency: CurrencyCode;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  lineItemsSummary?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  order: number;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  includedItems: string[];
  suitableFor: string;
  businessValue: string;
  ctaText: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface PortfolioItem {
  id: string;
  title: string;
  brandName: string;
  industry: string;
  summary: string;
  description: string;
  servicesProvided: string[];
  verifiedResults?: string;
  isDemonstration: boolean;
  featuredImage: string;
  status: PortfolioStatus;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContent {
  heroHeadline: string;
  heroSupportingCopy: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  positioningHeadline: string;
  positioningCopy: string;
  whyHeadline: string;
  finalCtaHeadline: string;
  finalCtaCopy: string;
  finalCtaButton: string;
  aboutPhilosophy: string;
  aboutMission: string;
  aboutApproach: string;
  aboutTeam: string;
  aboutValues: string;
  footerTagline: string;
  footerCopyright: string;
  updatedAt?: unknown;
}

export interface AgencySettings {
  agencyName: string;
  logoText?: string;
  logoImageUrl?: string;
  contactEmail: string;
  phoneNumber?: string;
  calendlyUrl?: string;
  fallbackBookingNote?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  tiktokUrl?: string;
  xUrl?: string;
  defaultCurrency: CurrencyCode;
  businessInfo?: string;
  updatedAt?: unknown;
}

export interface ActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: unknown;
}

export function formatCurrency(amountCents: number, currency: CurrencyCode = 'USD'): string {
  const value = (amountCents || 0) / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: amountCents % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function majorToCents(raw: string | number): number {
  const parsed = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(Math.round(parsed * 100), VALIDATION.MAX_MONEY_CENTS);
}

export function centsToMajorInput(cents: number): string {
  if (!cents) return '0';
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

export function formatTimestamp(value: unknown): string {
  if (!value) return '—';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    const d = new Date(String(value));
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function isValidHttpUrl(raw: string): boolean {
  if (!raw || !raw.trim()) return false;
  try {
    const candidate = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
    const url = new URL(candidate);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(raw?: string): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString();
    }
    return null;
  } catch {
    return null;
  }
}
