import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { AdminAuthProvider } from './admin/context/AuthContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './admin/layouts/AdminLayout';
import { ProtectedAdminRoute } from './routes/ProtectedRoute';
import { LoadingState } from './components/common/LoadingState';

import Home from './pages/Home';
import Services from './pages/Services';
import Locations from './pages/Locations';
import ServiceLocations from './pages/ServiceLocations';
import LocationServiceDetail from './pages/LocationServiceDetail';
import About from './pages/About';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import CaseStudyDetail from './pages/CaseStudyDetail';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import NotFound from './pages/NotFound';

// Lazy-load Admin Portal so public pages don't download recharts, TipTap, or CRUD managers
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const LeadsManager = lazy(() => import('./admin/pages/LeadsManager'));
const PostsManager = lazy(() => import('./admin/pages/PostsManager'));
const PagesManager = lazy(() => import('./admin/pages/PagesManager'));
const MediaManager = lazy(() => import('./admin/pages/MediaManager'));
const SettingsManager = lazy(() => import('./admin/pages/SettingsManager'));
const LocationPagesManager = lazy(() => import('./admin/pages/LocationPagesManager'));
const ServicesManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.ServicesManager }))
);
const LocationsManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.LocationsManager }))
);
const CategoriesManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.CategoriesManager }))
);
const PricingManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.PricingManager }))
);
const CaseStudiesManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.CaseStudiesManager }))
);
const TestimonialsManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.TestimonialsManager }))
);
const TeamManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.TeamManager }))
);
const FaqsManager = lazy(() =>
  import('./admin/pages/CrudPages').then((m) => ({ default: m.FaqsManager }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AdminAuthProvider>
          <ScrollToTop />
          <Suspense fallback={<LoadingState label="Loading..." />}>
            <Routes>
              {/* Public Website (No customer login required) */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/locations" element={<Locations />} />
                <Route path="/locations/:serviceSlug" element={<ServiceLocations />} />
                <Route path="/locations/:serviceSlug/:locationSlug" element={<LocationServiceDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/case-studies/:slug" element={<CaseStudyDetail />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsConditions />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Admin Portal (separate layout, lazy-loaded & protected session) */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<ProtectedAdminRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="leads" element={<LeadsManager />} />
                  <Route path="pages" element={<PagesManager />} />
                  <Route path="services" element={<ServicesManager />} />
                  <Route path="locations" element={<LocationsManager />} />
                  <Route path="location-pages" element={<LocationPagesManager />} />
                  <Route path="posts" element={<PostsManager />} />
                  <Route path="categories" element={<CategoriesManager />} />
                  <Route path="pricing" element={<PricingManager />} />
                  <Route path="case-studies" element={<CaseStudiesManager />} />
                  <Route path="testimonials" element={<TestimonialsManager />} />
                  <Route path="team" element={<TeamManager />} />
                  <Route path="faqs" element={<FaqsManager />} />
                  <Route path="media" element={<MediaManager />} />
                  <Route path="settings" element={<SettingsManager />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </AdminAuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
