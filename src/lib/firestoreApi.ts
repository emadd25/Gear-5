import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SITE_CONTENT,
} from '../data/defaultContent';
import type {
  ActivityLogRecord,
  AdminUser,
  AgencySettings,
  ClientRecord,
  InvoiceRecord,
  LeadRecord,
  PaymentRecord,
  PortfolioItem,
  ProjectRecord,
  ServiceItem,
  SiteContent,
} from '../types/gear5';
import { VALIDATION } from '../types/gear5';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function trimTo(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// ---------------------------------------------------------------------------
// Public Website Data Fetchers
// ---------------------------------------------------------------------------

export async function fetchPublicSiteBundle(): Promise<{
  siteContent: SiteContent;
  settings: AgencySettings;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  isSeeded: boolean;
}> {
  let siteContent = DEFAULT_SITE_CONTENT;
  let settings = DEFAULT_SETTINGS;
  let services = DEFAULT_SERVICES;
  let portfolio = DEFAULT_PORTFOLIO;
  let isSeeded = false;

  try {
    const contentSnap = await getDoc(doc(db, 'siteContent', 'public'));
    if (contentSnap.exists()) {
      siteContent = { ...DEFAULT_SITE_CONTENT, ...(contentSnap.data() as Partial<SiteContent>) };
      isSeeded = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteContent/public');
  }

  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'public'));
    if (settingsSnap.exists()) {
      settings = { ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<AgencySettings>) };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/public');
  }

  try {
    const servicesQ = query(
      collection(db, 'services'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(servicesQ);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }

  try {
    const portfolioQ = query(
      collection(db, 'portfolio'),
      where('status', '==', 'Published'),
      limit(50)
    );
    const snap = await getDocs(portfolioQ);
    if (!snap.empty) {
      portfolio = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItem, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'portfolio');
  }

  return { siteContent, settings, services, portfolio, isSeeded };
}

// ---------------------------------------------------------------------------
// Public Lead Enquiry Submission
// ---------------------------------------------------------------------------

export interface PublicLeadInput {
  name: string;
  email: string;
  brand: string;
  website?: string;
  adSpend?: string;
  requestedService: string;
  message: string;
}

export async function submitPublicLead(input: PublicLeadInput): Promise<string> {
  const payload = {
    name: trimTo(input.name, VALIDATION.MAX_NAME),
    email: trimTo(input.email, VALIDATION.MAX_EMAIL).toLowerCase(),
    brand: trimTo(input.brand, VALIDATION.MAX_BRAND),
    website: trimTo(input.website, VALIDATION.MAX_WEBSITE),
    adSpend: trimTo(input.adSpend, VALIDATION.MAX_AD_SPEND),
    requestedService: trimTo(input.requestedService, VALIDATION.MAX_SERVICE),
    message: trimTo(input.message, VALIDATION.MAX_MESSAGE),
    status: 'New' as const,
    internalNotes: '',
    followUpDate: '',
    discoveryCallBooked: false,
    source: 'website_contact_form',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, 'leads'), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'leads');
  }
}

// ---------------------------------------------------------------------------
// Audit Activity Logger (Admin Only)
// ---------------------------------------------------------------------------

export async function logAdminActivity(
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid: user.uid,
      actorEmail: trimTo(user.email ?? 'admin@gear5agency.com', VALIDATION.MAX_EMAIL),
      action: trimTo(action, 120),
      entityType: trimTo(entityType, 60),
      entityId: trimTo(entityId, 128),
      summary: trimTo(summary, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'activityLogs');
  }
}

export async function fetchActivityLogs(max = 50): Promise<ActivityLogRecord[]> {
  try {
    const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(max));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLogRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activityLogs');
  }
}

// ---------------------------------------------------------------------------
// Admin CRM: Leads
// ---------------------------------------------------------------------------

export async function fetchLeads(): Promise<LeadRecord[]> {
  try {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeadRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function updateLead(
  leadId: string,
  updates: Partial<Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) clean.name = trimTo(updates.name, VALIDATION.MAX_NAME);
  if (updates.email !== undefined) clean.email = trimTo(updates.email, VALIDATION.MAX_EMAIL).toLowerCase();
  if (updates.brand !== undefined) clean.brand = trimTo(updates.brand, VALIDATION.MAX_BRAND);
  if (updates.website !== undefined) clean.website = trimTo(updates.website, VALIDATION.MAX_WEBSITE);
  if (updates.adSpend !== undefined) clean.adSpend = trimTo(updates.adSpend, VALIDATION.MAX_AD_SPEND);
  if (updates.requestedService !== undefined)
    clean.requestedService = trimTo(updates.requestedService, VALIDATION.MAX_SERVICE);
  if (updates.message !== undefined) clean.message = trimTo(updates.message, VALIDATION.MAX_MESSAGE);
  if (updates.status !== undefined) clean.status = updates.status;
  if (updates.internalNotes !== undefined) clean.internalNotes = trimTo(updates.internalNotes, VALIDATION.MAX_NOTES);
  if (updates.followUpDate !== undefined) clean.followUpDate = trimTo(updates.followUpDate, 40);
  if (updates.discoveryCallBooked !== undefined) clean.discoveryCallBooked = Boolean(updates.discoveryCallBooked);
  if (updates.source !== undefined) clean.source = trimTo(updates.source, 60);

  try {
    await updateDoc(doc(db, 'leads', leadId), clean);
    await logAdminActivity('Updated lead', 'lead', leadId, `Updated lead ${updates.brand ?? leadId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${leadId}`);
  }
}

export async function deleteLead(leadId: string, label: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', leadId));
    await logAdminActivity('Deleted lead', 'lead', leadId, `Deleted lead ${label}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${leadId}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRM: Clients
// ---------------------------------------------------------------------------

export async function fetchClients(): Promise<ClientRecord[]> {
  try {
    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'clients');
  }
}

export async function createClient(
  data: Omit<ClientRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const payload = {
    contactPerson: trimTo(data.contactPerson, VALIDATION.MAX_NAME),
    businessEmail: trimTo(data.businessEmail, VALIDATION.MAX_EMAIL).toLowerCase(),
    companyName: trimTo(data.companyName, VALIDATION.MAX_COMPANY),
    website: trimTo(data.website, VALIDATION.MAX_WEBSITE),
    servicesPurchased: (data.servicesPurchased ?? []).slice(0, 10).map((s) => trimTo(s, 120)),
    status: data.status,
    startDate: trimTo(data.startDate, 40),
    contractEndDate: trimTo(data.contractEndDate, 40),
    monthlyRetainerCents: Math.max(0, Math.min(Math.round(data.monthlyRetainerCents), VALIDATION.MAX_MONEY_CENTS)),
    currency: data.currency,
    internalNotes: trimTo(data.internalNotes, VALIDATION.MAX_NOTES),
    leadId: trimTo(data.leadId, 128),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, 'clients'), payload);
    await logAdminActivity('Created client', 'client', ref.id, `Added client ${payload.companyName}`);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'clients');
  }
}

export async function updateClient(
  clientId: string,
  data: Partial<Omit<ClientRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.contactPerson !== undefined) clean.contactPerson = trimTo(data.contactPerson, VALIDATION.MAX_NAME);
  if (data.businessEmail !== undefined)
    clean.businessEmail = trimTo(data.businessEmail, VALIDATION.MAX_EMAIL).toLowerCase();
  if (data.companyName !== undefined) clean.companyName = trimTo(data.companyName, VALIDATION.MAX_COMPANY);
  if (data.website !== undefined) clean.website = trimTo(data.website, VALIDATION.MAX_WEBSITE);
  if (data.servicesPurchased !== undefined)
    clean.servicesPurchased = data.servicesPurchased.slice(0, 10).map((s) => trimTo(s, 120));
  if (data.status !== undefined) clean.status = data.status;
  if (data.startDate !== undefined) clean.startDate = trimTo(data.startDate, 40);
  if (data.contractEndDate !== undefined) clean.contractEndDate = trimTo(data.contractEndDate, 40);
  if (data.monthlyRetainerCents !== undefined)
    clean.monthlyRetainerCents = Math.max(0, Math.min(Math.round(data.monthlyRetainerCents), VALIDATION.MAX_MONEY_CENTS));
  if (data.currency !== undefined) clean.currency = data.currency;
  if (data.internalNotes !== undefined) clean.internalNotes = trimTo(data.internalNotes, VALIDATION.MAX_NOTES);
  if (data.leadId !== undefined) clean.leadId = trimTo(data.leadId, 128);

  try {
    await updateDoc(doc(db, 'clients', clientId), clean);
    await logAdminActivity('Updated client', 'client', clientId, `Updated client ${data.companyName ?? clientId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `clients/${clientId}`);
  }
}

export async function deleteClient(clientId: string, companyName: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'clients', clientId));
    await logAdminActivity('Deleted client', 'client', clientId, `Deleted client ${companyName}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `clients/${clientId}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRM: Projects
// ---------------------------------------------------------------------------

export async function fetchProjects(): Promise<ProjectRecord[]> {
  try {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }
}

export async function createProject(
  data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const payload = {
    clientId: trimTo(data.clientId, 128),
    clientName: trimTo(data.clientName, VALIDATION.MAX_COMPANY),
    title: trimTo(data.title, VALIDATION.MAX_TITLE),
    description: trimTo(data.description, VALIDATION.MAX_DESCRIPTION),
    status: data.status,
    deadline: trimTo(data.deadline, 40),
    valueCents: Math.max(0, Math.min(Math.round(data.valueCents), VALIDATION.MAX_MONEY_CENTS)),
    currency: data.currency,
    deliverables: trimTo(data.deliverables, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const ref = await addDoc(collection(db, 'projects'), payload);
    await logAdminActivity('Created project', 'project', ref.id, `Created project ${payload.title}`);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'projects');
  }
}

export async function updateProject(
  projectId: string,
  data: Partial<Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.clientId !== undefined) clean.clientId = trimTo(data.clientId, 128);
  if (data.clientName !== undefined) clean.clientName = trimTo(data.clientName, VALIDATION.MAX_COMPANY);
  if (data.title !== undefined) clean.title = trimTo(data.title, VALIDATION.MAX_TITLE);
  if (data.description !== undefined) clean.description = trimTo(data.description, VALIDATION.MAX_DESCRIPTION);
  if (data.status !== undefined) clean.status = data.status;
  if (data.deadline !== undefined) clean.deadline = trimTo(data.deadline, 40);
  if (data.valueCents !== undefined)
    clean.valueCents = Math.max(0, Math.min(Math.round(data.valueCents), VALIDATION.MAX_MONEY_CENTS));
  if (data.currency !== undefined) clean.currency = data.currency;
  if (data.deliverables !== undefined) clean.deliverables = trimTo(data.deliverables, 2000);

  try {
    await updateDoc(doc(db, 'projects', projectId), clean);
    await logAdminActivity('Updated project', 'project', projectId, `Updated project ${data.title ?? projectId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
  }
}

export async function deleteProject(projectId: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
    await logAdminActivity('Deleted project', 'project', projectId, `Deleted project ${title}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRM: Payments & Invoices
// ---------------------------------------------------------------------------

export async function fetchPayments(): Promise<PaymentRecord[]> {
  try {
    const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'payments');
  }
}

export async function createPayment(
  data: Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const payload = {
    clientId: trimTo(data.clientId, 128),
    clientName: trimTo(data.clientName, VALIDATION.MAX_COMPANY),
    projectId: trimTo(data.projectId, 128),
    invoiceNumber: trimTo(data.invoiceNumber, 60),
    amountCents: Math.max(0, Math.min(Math.round(data.amountCents), VALIDATION.MAX_MONEY_CENTS)),
    currency: data.currency,
    paymentDate: trimTo(data.paymentDate, 40),
    dueDate: trimTo(data.dueDate, 40),
    paymentMethod: data.paymentMethod,
    reference: trimTo(data.reference, 120),
    status: data.status,
    notes: trimTo(data.notes, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const ref = await addDoc(collection(db, 'payments'), payload);
    await logAdminActivity(
      'Recorded payment',
      'payment',
      ref.id,
      `Recorded ${payload.status} payment for ${payload.clientName}`
    );
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'payments');
  }
}

export async function updatePayment(
  paymentId: string,
  data: Partial<Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.clientId !== undefined) clean.clientId = trimTo(data.clientId, 128);
  if (data.clientName !== undefined) clean.clientName = trimTo(data.clientName, VALIDATION.MAX_COMPANY);
  if (data.projectId !== undefined) clean.projectId = trimTo(data.projectId, 128);
  if (data.invoiceNumber !== undefined) clean.invoiceNumber = trimTo(data.invoiceNumber, 60);
  if (data.amountCents !== undefined)
    clean.amountCents = Math.max(0, Math.min(Math.round(data.amountCents), VALIDATION.MAX_MONEY_CENTS));
  if (data.currency !== undefined) clean.currency = data.currency;
  if (data.paymentDate !== undefined) clean.paymentDate = trimTo(data.paymentDate, 40);
  if (data.dueDate !== undefined) clean.dueDate = trimTo(data.dueDate, 40);
  if (data.paymentMethod !== undefined) clean.paymentMethod = data.paymentMethod;
  if (data.reference !== undefined) clean.reference = trimTo(data.reference, 120);
  if (data.status !== undefined) clean.status = data.status;
  if (data.notes !== undefined) clean.notes = trimTo(data.notes, 2000);

  try {
    await updateDoc(doc(db, 'payments', paymentId), clean);
    await logAdminActivity('Updated payment', 'payment', paymentId, `Updated payment ${paymentId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${paymentId}`);
  }
}

export async function deletePayment(paymentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'payments', paymentId));
    await logAdminActivity('Deleted payment', 'payment', paymentId, `Deleted payment ${paymentId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `payments/${paymentId}`);
  }
}

export async function fetchInvoices(): Promise<InvoiceRecord[]> {
  try {
    const q = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InvoiceRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invoices');
  }
}

export async function createInvoice(
  data: Omit<InvoiceRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const payload = {
    invoiceNumber: trimTo(data.invoiceNumber, 60),
    clientId: trimTo(data.clientId, 128),
    clientName: trimTo(data.clientName, VALIDATION.MAX_COMPANY),
    projectId: trimTo(data.projectId, 128),
    amountCents: Math.max(0, Math.min(Math.round(data.amountCents), VALIDATION.MAX_MONEY_CENTS)),
    currency: data.currency,
    issueDate: trimTo(data.issueDate, 40),
    dueDate: trimTo(data.dueDate, 40),
    status: data.status,
    lineItemsSummary: trimTo(data.lineItemsSummary, 2000),
    notes: trimTo(data.notes, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const ref = await addDoc(collection(db, 'invoices'), payload);
    await logAdminActivity(
      'Created invoice',
      'invoice',
      ref.id,
      `Issued invoice ${payload.invoiceNumber} for ${payload.clientName}`
    );
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'invoices');
  }
}

export async function updateInvoice(
  invoiceId: string,
  data: Partial<Omit<InvoiceRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.invoiceNumber !== undefined) clean.invoiceNumber = trimTo(data.invoiceNumber, 60);
  if (data.clientId !== undefined) clean.clientId = trimTo(data.clientId, 128);
  if (data.clientName !== undefined) clean.clientName = trimTo(data.clientName, VALIDATION.MAX_COMPANY);
  if (data.projectId !== undefined) clean.projectId = trimTo(data.projectId, 128);
  if (data.amountCents !== undefined)
    clean.amountCents = Math.max(0, Math.min(Math.round(data.amountCents), VALIDATION.MAX_MONEY_CENTS));
  if (data.currency !== undefined) clean.currency = data.currency;
  if (data.issueDate !== undefined) clean.issueDate = trimTo(data.issueDate, 40);
  if (data.dueDate !== undefined) clean.dueDate = trimTo(data.dueDate, 40);
  if (data.status !== undefined) clean.status = data.status;
  if (data.lineItemsSummary !== undefined) clean.lineItemsSummary = trimTo(data.lineItemsSummary, 2000);
  if (data.notes !== undefined) clean.notes = trimTo(data.notes, 2000);

  try {
    await updateDoc(doc(db, 'invoices', invoiceId), clean);
    await logAdminActivity('Updated invoice', 'invoice', invoiceId, `Updated invoice ${data.invoiceNumber ?? invoiceId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `invoices/${invoiceId}`);
  }
}

export async function deleteInvoice(invoiceId: string, invoiceNumber: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'invoices', invoiceId));
    await logAdminActivity('Deleted invoice', 'invoice', invoiceId, `Deleted invoice ${invoiceNumber}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `invoices/${invoiceId}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CMS: Services, Portfolio, SiteContent, Settings, Admins
// ---------------------------------------------------------------------------

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function upsertService(service: ServiceItem): Promise<void> {
  const payload = {
    order: Math.max(1, Math.min(50, Math.round(service.order))),
    slug: trimTo(service.slug, 80).toLowerCase(),
    number: trimTo(service.number, 10),
    title: trimTo(service.title, 120),
    shortDescription: trimTo(service.shortDescription, 400),
    fullDescription: trimTo(service.fullDescription, 3000),
    includedItems: service.includedItems.slice(0, 12).map((item) => trimTo(item, 250)).filter(Boolean),
    suitableFor: trimTo(service.suitableFor, 600),
    businessValue: trimTo(service.businessValue, 600),
    ctaText: trimTo(service.ctaText, 80),
    published: Boolean(service.published),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'services', service.id), payload);
    await logAdminActivity('Saved service', 'service', service.id, `Saved service ${payload.title}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${service.id}`);
  }
}

export async function deleteService(serviceId: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
    await logAdminActivity('Deleted service', 'service', serviceId, `Deleted service ${title}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function fetchAllPortfolioAdmin(): Promise<PortfolioItem[]> {
  try {
    const q = query(collection(db, 'portfolio'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItem, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'portfolio');
  }
}

export async function createPortfolioItem(
  data: Omit<PortfolioItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const payload = {
    title: trimTo(data.title, 160),
    brandName: trimTo(data.brandName, 120),
    industry: trimTo(data.industry, 80),
    summary: trimTo(data.summary, 500),
    description: trimTo(data.description, 4000),
    servicesProvided: data.servicesProvided.slice(0, 10).map((s) => trimTo(s, 120)).filter(Boolean),
    verifiedResults: trimTo(data.verifiedResults, 800),
    isDemonstration: Boolean(data.isDemonstration),
    featuredImage: trimTo(data.featuredImage, 500),
    status: data.status,
    sortOrder: Math.max(0, Math.min(1000, Math.round(data.sortOrder))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const ref = await addDoc(collection(db, 'portfolio'), payload);
    await logAdminActivity('Created portfolio project', 'portfolio', ref.id, `Added ${payload.title}`);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'portfolio');
  }
}

export async function updatePortfolioItem(
  projectId: string,
  data: Partial<Omit<PortfolioItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.title !== undefined) clean.title = trimTo(data.title, 160);
  if (data.brandName !== undefined) clean.brandName = trimTo(data.brandName, 120);
  if (data.industry !== undefined) clean.industry = trimTo(data.industry, 80);
  if (data.summary !== undefined) clean.summary = trimTo(data.summary, 500);
  if (data.description !== undefined) clean.description = trimTo(data.description, 4000);
  if (data.servicesProvided !== undefined)
    clean.servicesProvided = data.servicesProvided.slice(0, 10).map((s) => trimTo(s, 120)).filter(Boolean);
  if (data.verifiedResults !== undefined) clean.verifiedResults = trimTo(data.verifiedResults, 800);
  if (data.isDemonstration !== undefined) clean.isDemonstration = Boolean(data.isDemonstration);
  if (data.featuredImage !== undefined) clean.featuredImage = trimTo(data.featuredImage, 500);
  if (data.status !== undefined) clean.status = data.status;
  if (data.sortOrder !== undefined) clean.sortOrder = Math.max(0, Math.min(1000, Math.round(data.sortOrder)));

  try {
    await updateDoc(doc(db, 'portfolio', projectId), clean);
    await logAdminActivity('Updated portfolio project', 'portfolio', projectId, `Updated ${data.title ?? projectId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portfolio/${projectId}`);
  }
}

export async function deletePortfolioItem(projectId: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'portfolio', projectId));
    await logAdminActivity('Deleted portfolio project', 'portfolio', projectId, `Deleted ${title}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `portfolio/${projectId}`);
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const payload = {
    heroHeadline: trimTo(content.heroHeadline, 200),
    heroSupportingCopy: trimTo(content.heroSupportingCopy, 600),
    heroPrimaryCta: trimTo(content.heroPrimaryCta, 80),
    heroSecondaryCta: trimTo(content.heroSecondaryCta, 80),
    positioningHeadline: trimTo(content.positioningHeadline, 200),
    positioningCopy: trimTo(content.positioningCopy, 1200),
    whyHeadline: trimTo(content.whyHeadline, 200),
    finalCtaHeadline: trimTo(content.finalCtaHeadline, 200),
    finalCtaCopy: trimTo(content.finalCtaCopy, 600),
    finalCtaButton: trimTo(content.finalCtaButton, 80),
    aboutPhilosophy: trimTo(content.aboutPhilosophy, 2500),
    aboutMission: trimTo(content.aboutMission, 2000),
    aboutApproach: trimTo(content.aboutApproach, 2500),
    aboutTeam: trimTo(content.aboutTeam, 2000),
    aboutValues: trimTo(content.aboutValues, 2000),
    footerTagline: trimTo(content.footerTagline, 300),
    footerCopyright: trimTo(content.footerCopyright, 200),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteContent', 'public'), payload);
    await logAdminActivity('Updated site content', 'siteContent', 'public', 'Updated public website copy');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/public');
  }
}

export async function saveAgencySettings(settings: AgencySettings): Promise<void> {
  const payload = {
    agencyName: trimTo(settings.agencyName, 120),
    logoText: trimTo(settings.logoText, 60),
    logoImageUrl: trimTo(settings.logoImageUrl, 500),
    contactEmail: trimTo(settings.contactEmail, VALIDATION.MAX_EMAIL).toLowerCase(),
    phoneNumber: trimTo(settings.phoneNumber, 60),
    calendlyUrl: trimTo(settings.calendlyUrl, 500),
    fallbackBookingNote: trimTo(settings.fallbackBookingNote, 300),
    instagramUrl: trimTo(settings.instagramUrl, 300),
    linkedinUrl: trimTo(settings.linkedinUrl, 300),
    tiktokUrl: trimTo(settings.tiktokUrl, 300),
    xUrl: trimTo(settings.xUrl, 300),
    defaultCurrency: settings.defaultCurrency,
    businessInfo: trimTo(settings.businessInfo, 1000),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'public'), payload);
    await logAdminActivity('Updated settings', 'settings', 'public', 'Updated agency settings & booking configuration');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/public');
  }
}

export async function seedPublicCmsDefaults(): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(db, 'siteContent', 'public'), {
    ...DEFAULT_SITE_CONTENT,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'settings', 'public'), {
    ...DEFAULT_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  for (const svc of DEFAULT_SERVICES) {
    const { id, ...rest } = svc;
    batch.set(doc(db, 'services', id), {
      ...rest,
      updatedAt: serverTimestamp(),
    });
  }
  for (const item of DEFAULT_PORTFOLIO) {
    const { id, ...rest } = item;
    batch.set(doc(db, 'portfolio', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    await logAdminActivity(
      'Initialized CMS defaults',
      'siteContent',
      'public',
      'Seeded initial Gear 5 public content, services, settings, and demonstration portfolio layouts'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/public');
  }
}

export async function fetchAdmins(): Promise<AdminUser[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUser, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminUser(uid: string, email: string, name: string): Promise<void> {
  const cleanUid = trimTo(uid, 128);
  const payload = {
    uid: cleanUid,
    email: trimTo(email, VALIDATION.MAX_EMAIL).toLowerCase(),
    name: trimTo(name, VALIDATION.MAX_NAME),
    role: 'admin' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'admins', cleanUid), payload);
    await logAdminActivity('Authorized admin', 'admin', cleanUid, `Granted admin access to ${payload.email}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminUser(adminId: string, email: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', adminId));
    await logAdminActivity('Revoked admin', 'admin', adminId, `Revoked admin access for ${email}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${adminId}`);
  }
}
