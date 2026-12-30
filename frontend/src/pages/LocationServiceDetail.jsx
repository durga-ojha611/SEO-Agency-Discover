import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, MapPin } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function LocationServiceDetail() {
  const { serviceSlug, locationSlug } = useParams();
  const [service, setService] = useState(null);
  const [location, setLocation] = useState(null);
  const [customPage, setCustomPage] = useState(null);
  const [allLocations, setAllLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback((showLoader = false) => {
    if (showLoader) {
      setLoading(true);
      setError('');
    }
    return Promise.all([
      publicApi.getService(serviceSlug),
      publicApi.getLocation(locationSlug),
      publicApi.getLocations().catch(() => []),
      publicApi.getLocationServicePage(serviceSlug, locationSlug).catch(() => null),
    ])
      .then(([svc, loc, locs, custom]) => {
        setService(svc);
        setLocation(loc);
        setAllLocations(locs || []);
        setCustomPage(custom || null);
      })
      .catch(() => {
        setError('This service or location page could not be found.');
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, [serviceSlug, locationSlug]);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  useLiveSync(['services', 'locations', 'locationServicePages'], () => loadData(false));

  if (loading) return <LoadingState label="Loading service details..." />;

  if (error || !service || !location) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="text-3xl font-extrabold text-[#062450]">Page Not Found</h1>
        <p className="mt-2 text-base text-[#64748B]">{error}</p>
        <Link
          to="/locations"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F77A09] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#DF6C06]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Our Services
        </Link>
      </div>
    );
  }

  const otherLocations = allLocations.filter((l) => l.slug !== location.slug);

  const heroTitle = customPage?.heroTitle || `${service.title} in`;
  const heroHighlight = customPage?.heroHighlight || location.name;
  const heroDescription = customPage?.heroDescription || location.shortDescription || service.shortDescription;
  const detailImage = customPage?.imageUrl || service.imageUrl || '/images/seo-workspace.jpg';
  const overviewEyebrow = customPage?.overviewEyebrow || 'Service Overview';
  const overviewHeading = customPage?.overviewHeading || '';
  const overviewP1 = customPage?.overviewParagraph1 || service.description || service.shortDescription;
  const overviewP2 = customPage?.overviewParagraph2 || location.description || '';
  const features = customPage?.features?.length ? customPage.features : service.features || [];
  const highlights = customPage?.highlights?.length ? customPage.highlights : location.highlights || [];
  const challenges = customPage?.challenges?.length ? customPage.challenges : service.challenges || [];
  const deliverables = customPage?.deliverables?.length ? customPage.deliverables : service.deliverables || [];
  const ctaHeading = customPage?.ctaHeading || '';
  const ctaDescription =
    customPage?.ctaDescription ||
    `Request a tailored ${service.title.toLowerCase()} plan for your business goals and budget.`;

  return (
    <>
      <SEOHead
        title={customPage?.seo?.metaTitle || `${service.title} in ${location.name} | SEO Agency Discover`}
        description={
          customPage?.seo?.metaDescription ||
          location.seo?.metaDescription ||
          `${service.shortDescription} Tailored delivery for businesses in ${location.name}${location.state ? `, ${location.state}` : ''}.`
        }
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: `${service.title} in ${location.name}`,
          areaServed: location.state ? `${location.name}, ${location.state}` : location.name,
          description: heroDescription,
        }}
      />

      {/* Clean Centered White Hero */}
      <section className="bg-white pb-8 pt-8 text-center sm:pt-10 lg:pb-10 lg:pt-12">
        <div className="container-site max-w-4xl">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-semibold text-[#64748B]"
          >
            <Link to="/locations" className="text-[#0086D9] transition hover:text-[#F77A09]">
              Locations
            </Link>
            <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
            <Link
              to={`/locations/${service.slug}`}
              className="text-[#0086D9] transition hover:text-[#F77A09]"
            >
              {service.title}
            </Link>
            <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
            <span className="text-[#062450]">{location.name}</span>
          </nav>

          <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-normal text-[#062450] sm:text-5xl lg:text-[56px]">
            {heroTitle} <span className="text-[#0086D9]">{heroHighlight}</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
            {heroDescription}
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              to="/contact?type=seo_audit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:w-auto sm:text-base"
            >
              Get Free SEO Audit <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex w-full items-center justify-center rounded-full border border-[#062450] bg-white px-7 py-3.5 text-sm font-bold text-[#062450] transition hover:bg-[#062450] hover:text-white sm:w-auto sm:text-base"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Full Service & Location Detail */}
      <section className="bg-[#FAF9F6] py-14 lg:py-20">
        <div className="container-site space-y-12 lg:space-y-16">
          {/* Overview Split */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                <img
                  src={detailImage}
                  alt={`${service.title} in ${location.name}`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#334155]">
                <MapPin className="h-4 w-4 shrink-0 text-[#0086D9]" />
                <span className="font-bold text-[#062450]">
                  {location.name}
                  {location.state ? `, ${location.state}` : ''}
                </span>
                {location.cities && (
                  <span className="text-[#64748B]">• {location.cities}</span>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-base font-extrabold text-[#F77A09] sm:text-lg">
                {overviewEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold leading-[1.15] tracking-normal text-[#062450] sm:text-4xl">
                {overviewHeading ? (
                  overviewHeading
                ) : (
                  <>
                    Growing Your Business With {service.title}{' '}
                    <span className="text-[#0086D9]">in {location.name}</span>
                  </>
                )}
              </h2>
              <p className="mt-4 text-base leading-[1.85] text-[#334155] sm:text-[17px]">
                {overviewP1}
              </p>
              {overviewP2 && (
                <p className="mt-4 text-base leading-[1.85] text-[#334155] sm:text-[17px]">
                  {overviewP2}
                </p>
              )}
            </div>
          </div>

          {/* Local Highlights + Service Features */}
          {(highlights.length > 0 || features.length > 0) && (
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
              {features.length > 0 && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
                  <p className="text-sm font-extrabold uppercase tracking-wide text-[#F77A09]">
                    What&apos;s Included
                  </p>
                  <h3 className="mt-1.5 text-2xl font-extrabold text-[#062450]">
                    Core {service.title} Features
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#334155] sm:text-[15px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {highlights.length > 0 && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
                  <p className="text-sm font-extrabold uppercase tracking-wide text-[#F77A09]">
                    Regional Focus
                  </p>
                  <h3 className="mt-1.5 text-2xl font-extrabold text-[#062450]">
                    Why Choose Us in {location.name}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#334155] sm:text-[15px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Challenges & Deliverables */}
          {(challenges.length > 0 || deliverables.length > 0) && (
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
              {challenges.length > 0 && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
                  <p className="text-sm font-extrabold uppercase tracking-wide text-[#0086D9]">
                    Problems We Solve
                  </p>
                  <h3 className="mt-1.5 text-2xl font-extrabold text-[#062450]">
                    Common Challenges in {location.name}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {challenges.map((ch) => (
                      <li
                        key={ch}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#334155] sm:text-[15px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F77A09]" />
                        <span>{ch}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {deliverables.length > 0 && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
                  <p className="text-sm font-extrabold uppercase tracking-wide text-[#0086D9]">
                    Clear Outcomes
                  </p>
                  <h3 className="mt-1.5 text-2xl font-extrabold text-[#062450]">
                    Key Deliverables
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {deliverables.map((del) => (
                      <li
                        key={del}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#334155] sm:text-[15px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Other Locations Switcher */}
          {otherLocations.length > 0 && (
            <div className="border-t border-[#E2E8F0] pt-12">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-wide text-[#F77A09]">
                    More Locations
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#062450] sm:text-3xl">
                    Explore {service.title} in{' '}
                    <span className="text-[#0086D9]">Other Cities</span>
                  </h2>
                </div>
                <Link
                  to={`/locations/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] transition hover:text-[#F77A09]"
                >
                  All locations <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {otherLocations.map((other) => (
                  <Link
                    key={other._id || other.slug}
                    to={`/locations/${service.slug}/${other.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#0086D9]"
                  >
                    <div className="overflow-hidden border-b border-[#E2E8F0] bg-[#F4F7FB]">
                      <img
                        src={other.imageUrl || '/images/local-seo-map.jpg'}
                        alt={other.name}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col items-center justify-center px-5 py-5 text-center">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 shrink-0 text-[#0086D9] transition-colors group-hover:text-[#F77A09]" />
                        <h3 className="text-xl font-extrabold text-[#062450] transition-colors group-hover:text-[#0086D9]">
                          {other.name}
                        </h3>
                      </div>
                      {other.state && (
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                          {other.state}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Locations FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="locations"
        eyebrow="Locations FAQ"
        description="Answers about how we deliver our services across cities and regions in India."
        bgClass="bg-white"
      />

      {/* Compact Rounded Navy CTA */}
      <section className="bg-[#FAF9F6] pb-16 pt-2">
        <div className="container-site">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#062450] px-8 py-9 text-center text-white sm:px-10 sm:py-10 lg:flex-row lg:px-12 lg:text-left">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
                {ctaHeading ? (
                  ctaHeading
                ) : (
                  <>
                    Ready to grow in <span className="text-[#F77A09]">{location.name}?</span>
                  </>
                )}
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">{ctaDescription}</p>
            </div>
            <Link
              to="/contact?type=seo_audit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:text-base"
            >
              Get Free SEO Audit <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
