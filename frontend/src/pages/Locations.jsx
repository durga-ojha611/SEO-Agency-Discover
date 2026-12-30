import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function Locations() {
  const [services, setServices] = useState([]);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getServices().catch(() => []),
      publicApi.getPage('locations').catch(() => null),
    ])
      .then(([svcs, pg]) => {
        setServices(svcs || []);
        setPageData(pg);
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  useLiveSync(['pages', 'services', 'locations'], () => loadData(false));

  if (loading) return <LoadingState label="Loading services..." />;

  const sectionMap = {};
  (pageData?.sections || []).forEach((s) => {
    sectionMap[s.key || s.type] = s.data;
  });
  const hero = sectionMap.hero || {};
  const faqHeader = sectionMap.faqHeader || {};
  const cta = sectionMap.cta || {};

  return (
    <>
      <SEOHead
        title={pageData?.seo?.metaTitle || 'Our Services by Location | SEO Agency Discover'}
        description={
          pageData?.seo?.metaDescription ||
          hero.description ||
          'Select a service to explore dedicated locations across India where we deliver SEO, paid ads, website development, and e-commerce growth.'
        }
      />

      {/* Clean Centered White Hero */}
      <section className="bg-white pb-8 pt-8 text-center sm:pt-10 lg:pb-10 lg:pt-12">
        <div className="container-site max-w-4xl">
          <p className="text-base font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
            {hero.eyebrow || 'Locations'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[62px]">
            {hero.heading || 'Our'}{' '}
            <span className="text-[#0086D9]">{hero.headingHighlight || 'Services'}</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
            {hero.description || 'Choose a service below to view the locations we serve.'}
          </p>
        </div>
      </section>

      {/* Compact Service Cards Grid (Image + Title + Short Detail Only) */}
      <section className="bg-[#FAF9F6] py-12 lg:py-16">
        <div className="container-site">
          {services.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-base font-medium text-[#64748B]">
                No services are currently published. Check back soon.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <Link
                  key={svc._id || svc.slug}
                  to={`/locations/${svc.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#0086D9]"
                >
                  <div className="overflow-hidden border-b border-[#E2E8F0] bg-[#F4F7FB]">
                    <img
                      src={svc.imageUrl || '/images/seo-workspace.jpg'}
                      alt={svc.imageAlt || svc.title}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h2 className="text-lg font-extrabold leading-snug text-[#062450] transition-colors group-hover:text-[#0086D9]">
                      {svc.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#334155]">
                      {svc.shortDescription || svc.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Locations FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="locations"
        eyebrow={faqHeader.eyebrow || 'Locations FAQ'}
        description={
          faqHeader.description ||
          'Answers about how we deliver our services across cities and regions in India.'
        }
        bgClass="bg-white"
      />

      {/* Compact Rounded Navy CTA */}
      <section className="bg-[#FAF9F6] pb-16 pt-2">
        <div className="container-site">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#062450] px-8 py-9 text-center text-white sm:px-10 sm:py-10 lg:flex-row lg:px-12 lg:text-left">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
                {cta.heading || "Don't see your"}{' '}
                <span className="text-[#F77A09]">{cta.headingHighlight || 'city yet?'}</span>
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                {cta.description ||
                  'We deliver remote SEO, ads, and website projects for businesses across India.'}
              </p>
            </div>
            <Link
              to={cta.buttonLink || '/contact?type=seo_audit'}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:text-base"
            >
              {cta.buttonLabel || 'Get Free SEO Audit'} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
