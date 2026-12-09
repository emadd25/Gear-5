import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SITE_CONTENT,
} from '../data/defaultContent';
import { fetchPublicSiteBundle } from '../lib/firestoreApi';
import type { AgencySettings, PortfolioItem, ServiceItem, SiteContent } from '../types/gear5';

interface SiteDataContextValue {
  siteContent: SiteContent;
  settings: AgencySettings;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  loading: boolean;
  isSeeded: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [settings, setSettings] = useState<AgencySettings>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [isSeeded, setIsSeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSiteData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const bundle = await fetchPublicSiteBundle();
      setSiteContent(bundle.siteContent);
      setSettings(bundle.settings);
      setServices(bundle.services);
      setPortfolio(bundle.portfolio);
      setIsSeeded(bundle.isSeeded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        siteContent,
        settings,
        services,
        portfolio,
        loading,
        isSeeded,
        error,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
