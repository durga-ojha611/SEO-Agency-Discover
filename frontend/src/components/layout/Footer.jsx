import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

const DEFAULT_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'About Us', path: '/about' },
  { label: 'Blog', path: '/blog' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Contact Us', path: '/contact' },
];

export function Footer() {
  const { settings } = useSettings();
  const brandName = settings?.brandName || 'SEO Agency Discover';
  const tagline =
    settings?.footer?.description ||
    'Digital Marketing Agency for SEO, Google Ads, Social Media Marketing & Website Development.';

  const navLinks = settings?.navbar?.links?.length
    ? settings.navbar.links
        .filter((l) => l.enabled !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : DEFAULT_NAV_LINKS;

  const contact = settings?.contact || {};
  const socials = settings?.socialLinks || {};

  return (
    <footer className="flex flex-col justify-between border-t border-[#E2E8F0] bg-white text-[#062450] lg:min-h-[68vh]">
      <div className="container-site flex flex-1 items-center py-14 sm:py-20 lg:py-32">
        <div className="grid w-full gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Big Logo, Description & Social Links */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-4 lg:space-y-6">
            <Link to="/" className="inline-flex items-center focus:outline-none" aria-label={brandName}>
              <img
                src={settings?.logo?.url || '/images/logo.jpg'}
                alt={`${brandName} logo`}
                className="h-20 w-auto object-contain sm:h-24 lg:h-32"
              />
            </Link>
            <p className="max-w-sm text-base leading-relaxed text-[#64748B]">
              {tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
                >
                  <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
                    <defs>
                      <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
                        <stop offset="0%" stopColor="#fdf497" />
                        <stop offset="5%" stopColor="#fdf497" />
                        <stop offset="45%" stopColor="#fd5949" />
                        <stop offset="60%" stopColor="#d6249f" />
                        <stop offset="90%" stopColor="#285AEB" />
                      </radialGradient>
                    </defs>
                    <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
                    <path
                      fill="#fff"
                      d="M12 7.1A4.9 4.9 0 1 0 16.9 12 4.9 4.9 0 0 0 12 7.1Zm0 8.1A3.2 3.2 0 1 1 15.2 12 3.2 3.2 0 0 1 12 15.2Zm6.2-8.3a1.15 1.15 0 1 1-1.15-1.15A1.15 1.15 0 0 1 18.2 6.9ZM12 5.4c2.15 0 2.4 0 3.25.05a4.4 4.4 0 0 1 1.5.28 2.65 2.65 0 0 1 1.52 1.52 4.4 4.4 0 0 1 .28 1.5c.04.85.05 1.1.05 3.25s0 2.4-.05 3.25a4.4 4.4 0 0 1-.28 1.5 2.65 2.65 0 0 1-1.52 1.52 4.4 4.4 0 0 1-1.5.28c-.85.04-1.1.05-3.25.05s-2.4 0-3.25-.05a4.4 4.4 0 0 1-1.5-.28 2.65 2.65 0 0 1-1.52-1.52 4.4 4.4 0 0 1-.28-1.5C5.41 14.4 5.4 14.15 5.4 12s0-2.4.05-3.25a4.4 4.4 0 0 1 .28-1.5 2.65 2.65 0 0 1 1.52-1.52 4.4 4.4 0 0 1 1.5-.28C9.6 5.41 9.85 5.4 12 5.4Zm0-1.6c-2.19 0-2.46 0-3.32.05a5.9 5.9 0 0 0-1.97.38 4.2 4.2 0 0 0-2.48 2.48 5.9 5.9 0 0 0-.38 1.97C3.8 9.54 3.8 9.81 3.8 12s0 2.46.05 3.32a5.9 5.9 0 0 0 .38 1.97 4.2 4.2 0 0 0 2.48 2.48 5.9 5.9 0 0 0 1.97.38c.86.04 1.13.05 3.32.05s2.46 0 3.32-.05a5.9 5.9 0 0 0 1.97-.38 4.2 4.2 0 0 0 2.48-2.48 5.9 5.9 0 0 0 .38-1.97c.04-.86.05-1.13.05-3.32s0-2.46-.05-3.32a5.9 5.9 0 0 0-.38-1.97 4.2 4.2 0 0 0-2.48-2.48 5.9 5.9 0 0 0-1.97-.38C14.46 3.8 14.19 3.8 12 3.8Z"
                    />
                  </svg>
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
                >
                  <svg viewBox="0 0 28 20" className="h-7 w-9" aria-hidden="true">
                    <rect width="28" height="20" rx="5" fill="#FF0000" />
                    <path d="M11 5.8v8.4l7.2-4.2L11 5.8Z" fill="#fff" />
                  </svg>
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
                >
                  <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
                    <rect width="24" height="24" rx="5" fill="#0A66C2" />
                    <path
                      fill="#fff"
                      d="M8.34 18.3H5.6V9.7h2.74v8.6ZM6.97 8.53a1.59 1.59 0 1 1 0-3.18 1.59 1.59 0 0 1 0 3.18ZM18.4 18.3h-2.73v-4.18c0-1-.02-2.28-1.39-2.28-1.4 0-1.61 1.09-1.61 2.21v4.25H9.94V9.7h2.62v1.18h.04a2.88 2.88 0 0 1 2.59-1.42c2.77 0 3.21 1.82 3.21 4.19v4.65Z"
                    />
                  </svg>
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
                >
                  <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
                    <rect width="24" height="24" rx="5" fill="#000000" />
                    <path
                      fill="#fff"
                      d="M16.99 6H19l-4.4 5.03L19.77 18h-4.05l-3.17-4.15L8.92 18H6.9l4.7-5.38L6.65 6h4.15l2.87 3.79L16.99 6Zm-.7 10.78h1.11L10.17 7.16H8.98l7.31 9.62Z"
                    />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Column 2: All Navbar Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 text-base font-bold text-[#062450]">Navigation</h3>
            <ul className="space-y-3.5 text-[15px] text-[#475569]">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="transition hover:text-[#0086D9]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Numbers, Email & Address */}
          <div className="lg:col-span-4">
            <h3 className="mb-5 text-base font-bold text-[#062450]">Contact</h3>
            <ul className="space-y-4 text-[15px] text-[#475569]">
              {contact.phone && (
                <li>
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-3 transition hover:text-[#0086D9]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#0086D9]" />
                    <span>{contact.phone}</span>
                  </a>
                </li>
              )}
              {contact.phone2 && (
                <li>
                  <a
                    href={`tel:${contact.phone2.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-3 transition hover:text-[#0086D9]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#0086D9]" />
                    <span>{contact.phone2}</span>
                  </a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-3 transition hover:text-[#0086D9]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#0086D9]" />
                    <span>{contact.email}</span>
                  </a>
                </li>
              )}
              {contact.address && (
                <li>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      contact.address.replace(/\//g, ' ')
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-3 transition hover:text-[#0086D9]"
                  >
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#F77A09]" />
                    <span>{contact.address}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Column 4: Legal Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 text-base font-bold text-[#062450]">Legal</h3>
            <ul className="space-y-3.5 text-[15px] text-[#475569]">
              <li>
                <Link to="/privacy-policy" className="transition hover:text-[#0086D9]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-[#0086D9]">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Legal Links */}
      <div className="border-t border-[#E2E8F0]">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-7 text-sm text-[#64748B] sm:flex-row">
          <p>{settings?.footer?.copyrightText || `© 2026 ${brandName}. All rights reserved.`}</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link to="/privacy-policy" className="font-medium transition hover:text-[#0086D9]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="font-medium transition hover:text-[#0086D9]">
              Terms &amp; Conditions
            </Link>
            <span className="text-[#94A3B8]">
              {settings?.footer?.locationLine || 'Delhi / NCR, India'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
