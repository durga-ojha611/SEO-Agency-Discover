import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useSettings } from '../../context/SettingsContext';

const DEFAULT_LINKS = [
  { label: 'Home', path: '/', isDropdown: false, enabled: true },
  { label: 'Services', path: '/services', isDropdown: true, enabled: true },
  { label: 'About Us', path: '/about', isDropdown: false, enabled: true },
  { label: 'Blog', path: '/blog', isDropdown: false, enabled: true },
  { label: 'Pricing', path: '/pricing', isDropdown: false, enabled: true },
  { label: 'Locations', path: '/locations', isDropdown: false, enabled: true },
  { label: 'Contact Us', path: '/contact', isDropdown: false, enabled: true },
];

export function Navbar() {
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setMobileServicesOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!servicesOpen && !mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [servicesOpen, mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openServices = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setServicesOpen(true);
  };

  const scheduleCloseServices = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setServicesOpen(false), 120);
  };

  const navLinks = (settings?.navbar?.links?.length ? settings.navbar.links : DEFAULT_LINKS)
    .filter((l) => l.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const services = (settings?.services || []).slice(0, 6);
  const ctaLabel = settings?.navbar?.ctaLabel || 'Get Free SEO Audit';
  const ctaLink = settings?.navbar?.ctaLink || '/contact?type=seo_audit';

  return (
    <>
      {/* Top Announcement Bar */}
      <Link
        to={ctaLink}
        className="block w-full bg-[#062450] px-4 py-2 text-center text-[12px] text-white transition hover:bg-[#0C3570] sm:py-2.5 sm:text-[14px] lg:text-[15px]"
      >
        <span className="font-extrabold uppercase tracking-wide text-[#F77A09]">
          Free SEO Audit
        </span>
        <span className="ml-2 font-medium text-slate-100">
          See how to turn search clicks into customers →
        </span>
      </Link>

      {/* Main Navigation Bar */}
      <header
        ref={headerRef}
        onMouseLeave={scheduleCloseServices}
        className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white transition-all duration-200"
      >
        <div className="flex h-[82px] w-full items-center justify-between gap-4 px-4 sm:h-[98px] sm:px-6 lg:grid lg:h-[108px] lg:grid-cols-[1fr_auto_1fr] xl:h-[120px] xl:px-10">
          {/* Left: Brand Logo */}
          <div className="justify-self-start">
            <BrandLogo
              brandName={settings?.brandName || 'SEO Agency Discover'}
              logoUrl={settings?.logo?.url || ''}
            />
          </div>

          {/* Center: Mathematically Centered Nav Links */}
          <nav
            className="hidden items-center justify-center gap-4 whitespace-nowrap justify-self-center lg:flex xl:gap-8"
            aria-label="Main navigation"
          >
            {navLinks.map((item) => {
              if (item.isDropdown) {
                const active = location.pathname.startsWith('/services') || servicesOpen;
                return (
                  <div
                    key={item.path}
                    onMouseEnter={openServices}
                    onMouseLeave={scheduleCloseServices}
                    className="relative flex h-[108px] items-center xl:h-[120px]"
                  >
                    <Link
                      to={item.path}
                      aria-expanded={servicesOpen}
                      onClick={() => setServicesOpen(false)}
                      className={`group inline-flex items-center gap-1.5 py-2 text-[15px] font-semibold transition-colors xl:text-[17px] ${
                        active ? 'text-[#0086D9]' : 'text-[#062450] hover:text-[#0086D9]'
                      }`}
                    >
                      {item.label}
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-200 ${
                          active
                            ? 'bg-[#E3F3FD] text-[#0086D9]'
                            : 'bg-[#F4F7FB] text-[#062450] group-hover:bg-[#E3F3FD] group-hover:text-[#0086D9]'
                        }`}
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 ease-out ${
                            servicesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </Link>

                    {/* Clean Wide 2-Column Services Dropdown attached flush to the navbar */}
                    {servicesOpen && (
                      <div className="absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2">
                        <div className="overflow-hidden rounded-b-2xl border border-t-0 border-[#E2E8F0] bg-white">
                          <div className="grid grid-cols-2 gap-1 p-3.5">
                            {services.map((svc) => (
                              <Link
                                key={svc._id || svc.slug}
                                to={`/locations/${svc.slug}/delhi`}
                                onClick={() => setServicesOpen(false)}
                                className="group/item flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-[14px] font-semibold text-[#062450] transition hover:bg-[#EBF6FD] hover:text-[#0086D9]"
                              >
                                <span className="truncate">{svc.title}</span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 -translate-x-1 text-[#0086D9] opacity-0 transition duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100" />
                              </Link>
                            ))}
                          </div>
                          <div className="border-t border-[#E2E8F0] bg-[#FAF9F6] px-5 py-3">
                            <Link
                              to="/services"
                              onClick={() => setServicesOpen(false)}
                              className="group/all inline-flex w-full items-center justify-between text-[13px] font-bold text-[#0086D9] transition hover:text-[#F77A09]"
                            >
                              <span>See all services</span>
                              <ArrowRight className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover/all:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onMouseEnter={() => setServicesOpen(false)}
                  onClick={() => setServicesOpen(false)}
                  className={({ isActive }) =>
                    `py-2 text-[15px] font-semibold transition-colors xl:text-[17px] ${
                      isActive ? 'text-[#0086D9]' : 'text-[#062450] hover:text-[#0086D9]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Primary Conversion CTA (No Customer Login) */}
          <div className="hidden items-center justify-self-end whitespace-nowrap lg:flex">
            <Link
              to={ctaLink}
              className="inline-flex items-center justify-center rounded-full bg-[#F77A09] px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-[#DF6C06] xl:px-6 xl:text-[15px]"
            >
              {ctaLabel}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#062450]/20 text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9] lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-side-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Right-Side Slide-In Mobile Drawer */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 bg-[#062450]/45 transition-opacity duration-300 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Drawer Panel (Slides from Right) */}
        <aside
          id="mobile-side-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className={`fixed inset-y-0 right-0 flex w-[300px] max-w-[85vw] flex-col border-l border-[#E2E8F0] bg-white transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center focus:outline-none"
              aria-label={settings?.brandName || 'SEO Agency Discover'}
            >
              <img
                src={settings?.logo?.url || '/images/logo.jpg'}
                alt={`${settings?.brandName || 'SEO Agency Discover'} logo`}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4" aria-label="Mobile navigation">
            {navLinks.map((item) => {
              if (item.isDropdown) {
                const active = location.pathname.startsWith('/services');
                return (
                  <div key={item.path}>
                    <button
                      type="button"
                      onClick={() => setMobileServicesOpen((prev) => !prev)}
                      aria-expanded={mobileServicesOpen}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-[16px] font-semibold transition ${
                        active || mobileServicesOpen
                          ? 'bg-[#EBF5FC] text-[#0086D9]'
                          : 'text-[#062450] hover:bg-[#F4F7FB]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 stroke-[2.5] transition-transform duration-200 ${
                          mobileServicesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {mobileServicesOpen && (
                      <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l-2 border-[#E2E8F0] pl-3">
                        <Link
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-2.5 py-2 text-sm font-bold text-[#0086D9] hover:bg-[#F4F7FB]"
                        >
                          All Services →
                        </Link>
                        {services.map((svc) => (
                          <Link
                            key={svc.slug}
                            to={`/locations/${svc.slug}/delhi`}
                            onClick={() => setMobileOpen(false)}
                            className="rounded-lg px-2.5 py-2 text-sm font-medium text-[#334155] hover:bg-[#F4F7FB] hover:text-[#0086D9]"
                          >
                            {svc.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-3 text-[16px] font-semibold transition ${
                      isActive ? 'bg-[#EBF5FC] text-[#0086D9]' : 'text-[#062450] hover:bg-[#F4F7FB]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Drawer Footer CTA */}
          <div className="shrink-0 border-t border-[#E2E8F0] p-4">
            <Link
              to={ctaLink}
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[#DF6C06]"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
