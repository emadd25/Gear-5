/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AdminGate } from './components/admin/AdminGate';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastProvider } from './components/ui/ToastProvider';
import { AuthProvider } from './context/AuthContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminClients } from './pages/admin/AdminClients';
import { AdminContent } from './pages/admin/AdminContent';
import { AdminLeads } from './pages/admin/AdminLeads';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminPayments } from './pages/admin/AdminPayments';
import { AdminPortfolio } from './pages/admin/AdminPortfolio';
import { AdminProjects } from './pages/admin/AdminProjects';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { HomePage } from './pages/public/HomePage';
import { LegalPage } from './pages/public/LegalPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { WorkDetailPage } from './pages/public/WorkDetailPage';
import { WorkPage } from './pages/public/WorkPage';

const KNOWN_DIRECT_ROUTES = ['/admin', '/services', '/about', '/work', '/contact', '/privacy', '/terms'];

function ScrollToTop() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Support direct root-domain deep links like /admin or /services when loaded without #
    const rawPath = window.location.pathname;
    if (!window.location.hash && KNOWN_DIRECT_ROUTES.some((r) => rawPath === r || rawPath.startsWith(`${r}/`))) {
      navigate(`${rawPath}${window.location.search}`, { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ErrorBoundary>
          <ToastProvider>
            <AuthProvider>
              <SiteDataProvider>
                <HashRouter>
                  <ScrollToTop />
                  <Routes>
                    {/* Public Website */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/services/:slug" element={<ServicesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/work" element={<WorkPage />} />
                    <Route path="/work/:id" element={<WorkDetailPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy" element={<LegalPage mode="privacy" />} />
                    <Route path="/terms" element={<LegalPage mode="terms" />} />

                    {/* Protected Private Admin Console */}
                    <Route
                      path="/admin"
                      element={
                        <AdminGate>
                          <AdminOverview />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/leads"
                      element={
                        <AdminGate>
                          <AdminLeads />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/clients"
                      element={
                        <AdminGate>
                          <AdminClients />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/projects"
                      element={
                        <AdminGate>
                          <AdminProjects />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/payments"
                      element={
                        <AdminGate>
                          <AdminPayments />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/portfolio"
                      element={
                        <AdminGate>
                          <AdminPortfolio />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/content"
                      element={
                        <AdminGate>
                          <AdminContent />
                        </AdminGate>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <AdminGate>
                          <AdminSettings />
                        </AdminGate>
                      }
                    />

                    {/* Catch-all fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </HashRouter>
              </SiteDataProvider>
            </AuthProvider>
          </ToastProvider>
        </ErrorBoundary>
      </ThemeProvider>
    </MotionConfig>
  );
}
