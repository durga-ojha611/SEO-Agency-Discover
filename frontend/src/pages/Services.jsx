import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function Services() {
  const [services, setServices] = useState([]);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getServices().catch(() => []),
      publicApi.getPage('services').catch(() => null),
    ])
      .then(([svcs, pg]) => {
        setServices(svcs || []);
        setPage(pg);
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  useLiveSync(['pages', 'services'], () => loadData(false));

  if (loading) return <LoadingState label="Loading services..." />;

  const sectionMap = {};
  (page?.sections || []).forEach((s) => {
    sectionMap[s.key || s.type] = s.data;
  });
  const hero = sectionMap.hero || {};
  const cta = sectionMap.cta || {};

  return (
    <>
      <SEOHead
        title={page?.seo?.metaTitle || 'SEO & Digital Growth Services | SEO Agency Discover'}
        description={page?.seo?.metaDescription || hero.description || 'Explore technical SEO, local search, Google Ads, Meta Ads, website development, and Shopify growth services built around real business enquiries.'}
      />

      {/* Clean Centered White Hero */}
      <section className="bg-white pb-8 pt-8 text-center sm:pt-10 lg:pb-10 lg:pt-12">
        <div className="container-site max-w-4xl">
          <p className="text-base font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
            {hero.eyebrow || 'Services'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[62px]">
            {hero.heading || 'Services That Turn Visibility Into'}{' '}
            <span className="text-[#0086D9]">{hero.headingHighlight || 'Business Growth.'}</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
            {hero.description || 'Clear explanations of every service we provide, how it helps your website win qualified enquiries, and where to explore full regional details.'}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              to="/contact?type=seo_audit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:w-auto sm:text-base"
            >
              {hero.primaryLabel || 'Get Free SEO Audit'} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex w-full items-center justify-center rounded-full border border-[#062450] bg-white px-7 py-3.5 text-sm font-bold text-[#062450] transition hover:bg-[#062450] hover:text-white sm:w-auto sm:text-base"
            >
              {hero.secondaryLabel || 'View Pricing'}
            </Link>
          </div>
        </div>
      </section>

      {/* All Services on One Unified Off-White Background */}
      <section className="bg-[#FAF9F6] py-16 lg:py-20">
        <div className="container-site space-y-20 lg:space-y-28">
          {services.map((svc, idx) => (
            <div
              key={svc._id}
              className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              {/* Image */}
              <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]">
                  <img
                    src={svc.imageUrl || '/images/seo-workspace.jpg'}
                    alt={svc.imageAlt || svc.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              {/* Explanation */}
              <div className="lg:col-span-7">
                <p className="text-lg font-extrabold text-[#F77A09]">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h2 className="mt-2 text-2xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#062450] sm:text-3xl lg:text-[34px] xl:text-[38px] lg:whitespace-nowrap">
                  {svc.title}
                </h2>
                <p className="mt-4 text-base leading-[1.8] text-[#334155] sm:text-[17px]">
                  {svc.description || svc.shortDescription}
                </p>

                {svc.features?.length > 0 && (
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {svc.features.slice(0, 6).map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#062450] sm:text-[15px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <Link
                    to={`/locations/${svc.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#062450] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#0C3570] sm:w-auto"
                  >
                    View Details <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact?type=seo_audit"
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#062450] bg-white px-7 py-3.5 text-sm font-bold text-[#062450] transition hover:bg-[#062450] hover:text-white sm:w-auto"
                  >
                    Request Consultation
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Services FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="services"
        eyebrow="Services FAQ"
        description="Helpful answers about our SEO, ads, website development, and e-commerce services."
        bgClass="bg-white"
      />

      {/* Compact Rounded Navy CTA */}
      <section className="bg-[#FAF9F6] pb-16 pt-4">
        <div className="container-site">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#062450] px-8 py-9 text-center text-white sm:px-10 sm:py-10 lg:flex-row lg:px-12 lg:text-left">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
                {cta.heading || 'Not sure which service'}{' '}
                <span className="text-[#F77A09]">{cta.headingHighlight || 'fits best?'}</span>
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                {cta.description || 'Share your website and goals for a straightforward recommendation.'}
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
