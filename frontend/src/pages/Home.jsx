import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart2,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  ScanSearch,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Star,
  Quote,
} from 'lucide-react';
import { publicApi } from '../services/api';
import { ServiceCard } from '../components/services/ServiceCard';
import { SEOHead } from '../components/common/SEOHead';
import { FaqAccordion } from '../components/common/FaqAccordion';
import { LoadingState } from '../components/common/LoadingState';
import { WhyChooseUsSection } from '../components/common/WhyChooseUsSection';
import { CardCarousel } from '../components/common/CardCarousel';
import { useLiveSync } from '../hooks/useLiveSync';

const WORK_ICONS = [ScanSearch, ClipboardList, SlidersHorizontal, BarChart3];

const DEFAULT_WORK_STEPS = [
  {
    title: 'Discover',
    description: 'Understand your website, competitors, audience and existing performance.',
  },
  {
    title: 'Plan',
    description: 'Set priorities and build a roadmap around your business goals.',
  },
  {
    title: 'Execute',
    description: 'Implement SEO, campaigns, content and website improvements.',
  },
  {
    title: 'Improve',
    description: 'Review results, report clearly and refine the next steps.',
  },
];

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadHome = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getPage('home').catch(() => null),
      publicApi.getServices({ featured: true }).catch(() => []),
      publicApi.getPricing().catch(() => []),
      publicApi.getTestimonials().catch(() => []),
      publicApi.getFaqs('home').catch(() => []),
    ])
      .then(([page, services, pricing, testimonials, faqs]) => {
        setData({ page, services, pricing, testimonials, faqs });
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadHome(true);
  }, [loadHome]);

  useLiveSync(['pages', 'services', 'pricing', 'testimonials', 'faqs'], () => loadHome(false));

  if (loading) return <LoadingState label="Loading..." />;

  const sectionMap = {};
  (data?.page?.sections || []).forEach((s) => {
    if (s.enabled !== false) sectionMap[s.key || s.type] = s.data;
  });

  const hero = sectionMap.hero || {
    headingLine1: 'Get discovered.',
    headingLine2: 'Turn clicks into',
    headingHighlight: 'customers.',
    description:
      'Data-driven SEO that puts your brand at the top of search and turns organic traffic into real enquiries.',
    primaryCTA: { label: 'Get Free SEO Audit', target: '/contact?type=seo_audit' },
    secondaryCTA: { label: 'Explore Services', target: 'services' },
  };

  const howWeDo = sectionMap.howWeDo || {
    heading: 'How We Deliver Results',
    description: 'Watch how our SEO process turns search visibility into consistent customer enquiries.',
    videoUrl: '',
    videoTitle: 'SEO Results Walkthrough',
    posterImageUrl: '/images/seo-workspace.jpg',
    highlights: [
      { title: 'Technical Precision', desc: 'Fast, crawlable, properly indexed pages.' },
      { title: 'Search-Intent Content', desc: 'Pages built to convert ready buyers.' },
      { title: 'Clear Reporting', desc: 'Monthly updates tied directly to leads.' },
    ],
  };

  const servicesHeader = sectionMap.servicesHeader || {
    heading: 'SEO Services',
    subtitle: 'Everything your website needs to rank higher and win qualified customers.',
  };

  const howWeWork = sectionMap.howWeWork || {
    eyebrow: 'How Do We Work',
    headingLine1: 'Less guesswork.',
    headingLine2: 'More direction.',
    subtitle: 'A clear process to understand your business, identify opportunities and measure progress.',
    steps: DEFAULT_WORK_STEPS,
  };

  const reviewsHeader = sectionMap.reviewsHeader || {
    heading: 'Client Reviews',
    subtitle: 'What our clients say about working with us.',
  };

  const finalCta = sectionMap.finalCta || {
    heading: 'Ready to grow your organic traffic?',
    description: 'Request your free SEO audit and get a clear action plan for your website.',
    buttonLabel: 'Get Free SEO Audit',
    buttonLink: '/contact?type=seo_audit',
  };

  const proofStats = sectionMap.proofStats || {
    items: [
      { value: '120+', label: 'Clients Acquired' },
      { value: '450+', label: 'SEO Audits Delivered' },
      { value: '4', label: 'Core Growth Pillars' },
      { value: '92%', label: 'Client Retention' },
    ],
  };

  const steps = howWeWork.steps?.length ? howWeWork.steps : DEFAULT_WORK_STEPS;

  return (
    <>
      <SEOHead
        title={data?.page?.seo?.metaTitle || 'SEO Pro | Get Discovered. Turn Clicks Into Customers.'}
        description={data?.page?.seo?.metaDescription || hero.description}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'SEO Pro',
          description: hero.description,
        }}
      />

      {/* 1. CLEAN SPLIT HERO (Matching Reference Design) */}
      <section className="overflow-hidden bg-white pb-12 pt-8 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-16">
        <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Headline, Description, Rounded CTAs & Trust Line */}
          <div className="lg:col-span-6">
            <h1 className="text-[36px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[60px]">
              <span className="block">{hero.headingLine1 || 'Get discovered.'}</span>
              <span className="block">{hero.headingLine2 || 'Turn clicks into'}</span>
              <span className="block text-[#0086D9]">{hero.headingHighlight || 'customers.'}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
              {hero.description ||
                'Grow your online presence with SEO, performance marketing and websites built around your business goals. One strategy, from discovery to conversion.'}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                to={hero.primaryLink || hero.primaryCTA?.target || '/contact?type=seo_audit'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:w-auto sm:text-base"
              >
                {hero.primaryLabel || hero.primaryCTA?.label || 'Get a Free SEO Audit'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={hero.secondaryLink || '#services'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#062450] bg-white px-7 py-3.5 text-sm font-bold text-[#062450] transition hover:bg-[#062450] hover:text-white sm:w-auto sm:text-base"
              >
                {hero.secondaryLabel || hero.secondaryCTA?.label || 'Explore Services'}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0086D9]" /> No account required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-4 w-4 text-[#0086D9]" /> Manual initial audit review
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BarChart2 className="h-4 w-4 text-[#0086D9]" /> Transparent reporting
              </span>
            </div>
          </div>

          {/* Right: 3-Image Editorial Collage (Hidden on mobile, visible on lg+) */}
          <div className="relative mx-auto hidden w-full max-w-[540px] px-2 sm:px-0 lg:col-span-6 lg:block lg:max-w-none">
            <div className="grid grid-cols-12 items-center gap-4 sm:gap-5">
              {/* Left Stack: Top Image + Bottom Image */}
              <div className="col-span-6 flex flex-col gap-4 sm:gap-5">
                <div className="relative">
                  <div className="overflow-hidden rounded-[26px] border border-[#E6E4DE] bg-[#FAF9F6] p-1.5">
                    <img
                      src={hero.imageTop || '/images/hero-editorial-top.jpg'}
                      alt="Agency director reviewing organic search growth charts"
                      className="aspect-[4/3] w-full rounded-[20px] object-cover object-top"
                    />
                  </div>
                  {/* Floating Sky-Blue Growth Badge */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 -top-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#0086D9] text-white ring-4 ring-white"
                  >
                    <TrendingUp className="h-4 w-4" />
                  </span>
                </div>

                <div className="relative">
                  <div className="overflow-hidden rounded-[26px] border border-[#E6E4DE] bg-[#FAF9F6] p-1.5">
                    <img
                      src={hero.imageBottom || '/images/hero-editorial-bottom.jpg'}
                      alt="SEO strategy team collaborating in a bright modern studio"
                      className="aspect-[4/3] w-full rounded-[20px] object-cover object-top"
                    />
                  </div>
                  {/* Floating Navy Search Icon Badge */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#062450] text-white ring-4 ring-white"
                  >
                    <Search className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Right Staggered Tall Image */}
              <div className="col-span-6">
                <div className="overflow-hidden rounded-[26px] border border-[#E6E4DE] bg-[#FAF9F6] p-1.5">
                  <img
                    src={hero.imageTall || '/images/hero-editorial-tall.jpg'}
                    alt="Executive SEO analyst reviewing search performance trends"
                    className="aspect-[3/4] w-full rounded-[20px] object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROOF STATS BAR (Directly below Hero Video) */}
      {(proofStats.items || []).length > 0 && (
        <section className="w-full bg-[#062450] text-white">
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 lg:grid-cols-4">
            {proofStats.items.slice(0, 4).map((stat, idx) => (
              <div
                key={`${stat.label}-${idx}`}
                className={`flex flex-col items-center justify-center px-5 py-7 text-center sm:py-9 lg:py-11 ${idx > 0 ? 'lg:border-l lg:border-white/15' : ''
                  } ${idx % 2 === 1 ? 'border-l border-white/15 lg:border-l' : ''} ${idx >= 2 ? 'border-t border-white/15 lg:border-t-0' : ''
                  }`}
              >
                <span className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {stat.value}
                </span>
                <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300 sm:text-xs">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. OUR SERVICES (Directly below Hero + Proof Stats Bar) */}
      <section id="services" className="scroll-mt-24 bg-white py-14 sm:py-20 lg:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#062450] sm:text-5xl lg:text-[66px]">
              {servicesHeader.heading || 'Our'}{' '}
              <span className="text-[#0086D9]">{servicesHeader.headingHighlight || 'Services'}</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
              {servicesHeader.subtitle ||
                'Everything you need to grow search visibility, drive qualified leads, and scale online revenue.'}
            </p>
          </div>

          <div className="mt-12">
            <CardCarousel
              items={data?.services || []}
              visibleCount={6}
              gridClassName="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
              itemWidthClass="w-[86%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)]"
              renderItem={(svc) => <ServiceCard key={svc._id} service={svc} />}
            />
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#062450] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#0C3570]"
            >
              See All Services Details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2B. WHY CHOOSE US (Directly below Our Services) */}
      <WhyChooseUsSection bgClass="bg-[#FAF9F6]" />

      {/* 2C. HOW DO WE WORK */}
      <section className="border-t border-[#E2E8F0]/70 bg-white py-20 lg:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block text-sm font-extrabold uppercase tracking-[0.14em] text-[#F77A09] sm:text-base">
              {howWeWork.eyebrow || 'How Do We Work'}
            </span>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#062450] sm:text-5xl lg:text-[56px]">
              {howWeWork.headingLine1 || 'Less guesswork.'}{' '}
              <span className="text-[#0086D9]">{howWeWork.headingLine2 || 'More direction.'}</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
              {howWeWork.subtitle ||
                'A clear process to understand your business, identify opportunities and measure progress.'}
            </p>
          </div>

          <div className="relative mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {/* Subtle horizontal connector line on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-10 right-10 top-7 hidden h-[2px] bg-[#E2E8F0] lg:block"
            />

            {steps.slice(0, 4).map((step, idx) => {
              const Icon = WORK_ICONS[idx % WORK_ICONS.length];
              return (
                <div
                  key={`${step.title}-${idx}`}
                  className="group relative flex flex-col items-center text-center"
                >
                  {/* Step Number Circle on the timeline */}
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-[#062450] text-sm font-extrabold text-white ring-4 ring-white transition-colors duration-300 group-hover:bg-[#F77A09]">
                    0{idx + 1}
                  </div>

                  {/* Clean Flat Card */}
                  <div className="mt-6 flex w-full flex-1 flex-col items-center rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-7 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#0086D9]/40">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#DCE6F2] bg-white text-[#062450] transition-colors duration-200 group-hover:border-[#0086D9] group-hover:bg-[#E3F3FD] group-hover:text-[#0086D9]">
                      <Icon className="h-5 w-5 stroke-[1.9]" />
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold text-[#062450]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FIND YOUR PERFECT FIT (Same card layout as /pricing) */}
      {(data?.pricing || []).length > 0 && (
        <section className="bg-white py-20 lg:py-24">
          <div className="container-site">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block text-sm font-extrabold uppercase tracking-[0.14em] text-[#F77A09]">
                Find your perfect fit
              </span>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#062450] sm:text-4xl lg:text-[48px]">
                Growth at <span className="text-[#0086D9]">every stage.</span>
              </h2>
              <p className="mt-3 text-lg text-[#64748B]">
                Explore SEO support for small businesses, growing brands and more complex websites.
              </p>
            </div>

            <div className="mt-14">
              <CardCarousel
                items={data.pricing}
                visibleCount={3}
                gridClassName="grid gap-7 lg:grid-cols-3"
                itemWidthClass="w-[88%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)]"
                renderItem={(plan) => (
                  <div
                    key={plan._id}
                    className={`relative flex h-full flex-col rounded-card bg-white p-8 ${plan.highlighted
                        ? 'border-2 border-[#F77A09]'
                        : 'border border-[#E2E8F0]'
                      }`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#F77A09] px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
                        {plan.badge}
                      </span>
                    )}
                    <h3 className="text-2xl font-extrabold text-[#062450]">{plan.name}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">{plan.subtitle}</p>
                    <div className="mt-6 flex items-baseline gap-1">
                      {plan.price != null ? (
                        <>
                          <span className="text-4xl font-extrabold text-[#062450]">
                            {plan.currencySymbol || '₹'}{plan.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-sm font-medium text-[#64748B]">{plan.billingPeriod}</span>
                        </>
                      ) : (
                        <span className="text-4xl font-extrabold text-[#062450]">
                          {plan.customLabel || 'Custom Quote'}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-[#334155]">{plan.description}</p>
                    <ul className="mt-6 flex-1 space-y-3 border-t border-[#E2E8F0] pt-6 text-sm text-[#062450]">
                      {(plan.features || []).slice(0, 4).map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={
                        plan.price != null
                          ? `/contact?plan=${plan.slug}&type=consultation`
                          : '/contact?type=custom_quote'
                      }
                      className={`mt-8 w-full ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      {plan.ctaLabel || 'View package'} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              />
            </div>
          </div>
        </section>
      )}

      {/* 3. CLIENT REVIEWS (Above How Do We Work, Off-White Background) */}
      {(data?.testimonials || []).length > 0 && (
        <section className="bg-[#FAF9F6] py-20 lg:py-24">
          <div className="container-site">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
                {reviewsHeader.eyebrow || 'Client Reviews'}
              </span>
              <h2 className="mt-2.5 text-3xl font-extrabold text-[#062450] sm:text-4xl lg:text-5xl">
                {reviewsHeader.heading || 'Trusted by Growing Brands That Care About Results'}
              </h2>
              <p className="mt-4 text-lg text-[#64748B]">
                {reviewsHeader.subtitle || 'What marketing leaders and founders say about working with our SEO team.'}
              </p>
            </div>

            <div className="mt-12">
              <CardCarousel
                items={data.testimonials}
                visibleCount={4}
                gridClassName="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
                itemWidthClass="w-[86%] sm:w-[48%] lg:w-[calc((100%-4.5rem)/4)]"
                renderItem={(t) => (
                  <div
                    key={t._id}
                    className="flex h-full flex-col rounded-2xl border border-[#E7E5E0] bg-white p-6 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5 text-[#F77A09]">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-[#CBD5E1]" />
                    </div>

                    <p className="mt-4 flex-1 text-sm leading-relaxed text-[#334155]">
                      “{t.quote}”
                    </p>

                    <div className="mt-6 flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
                      {t.imageUrl ? (
                        <img
                          src={t.imageUrl}
                          alt={t.name}
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#E2E8F0]"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#062450] text-xs font-extrabold text-white">
                          {t.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#062450]">{t.name}</p>
                        <p className="truncate text-xs text-[#64748B]">
                          {t.role ? `${t.role}, ` : ''}{t.company}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              />
            </div>
          </div>
        </section>
      )}

      {/* 5B. ABOUT US INSIGHT (Directly below Client Reviews) */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12">
          {/* Left Image */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#F4F7FB]">
              <img
                src="/images/hero-strategist.jpg"
                alt="SEO Agency Discover strategist working on a client growth roadmap"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          {/* Right Insight Copy */}
          <div className="lg:col-span-6">
            <span className="inline-block text-sm font-extrabold uppercase tracking-[0.14em] text-[#F77A09]">
              About Us
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold leading-[1.1] tracking-tight text-[#062450] sm:text-4xl lg:text-5xl">
              Real people. <span className="text-[#0086D9]">Honest SEO.</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#475569]">
              We’re SEO Agency Discover—a hands-on team helping businesses get found on Google, run profitable ad campaigns, and build fast websites without confusing jargon or empty promises.
            </p>

            <div className="mt-7 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0086D9]" />
                <div>
                  <p className="text-sm font-bold text-[#062450]">Plain-English Reporting</p>
                  <p className="text-sm text-[#64748B]">Clear monthly updates tied directly to leads, not vanity numbers.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0086D9]" />
                <div>
                  <p className="text-sm font-bold text-[#062450]">Direct Specialist Access</p>
                  <p className="text-sm text-[#64748B]">Work straight with the team auditing, writing, and building your growth.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0086D9]" />
                <div>
                  <p className="text-sm font-bold text-[#062450]">Built for Long-Term Growth</p>
                  <p className="text-sm text-[#64748B]">Ethical SEO and conversion-focused web work that compounds over time.</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#062450] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#0C3570]"
              >
                Learn More About Us <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SPLIT FAQ SECTION (Stacked F / A / Q on left, open free list on right) */}
      <section className="bg-[#FAF9F6] py-14 sm:py-20 lg:py-28">
        <div className="container-site grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <h2 className="text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] text-[#062450] sm:text-5xl lg:text-[68px]">
              <span className="block">Frequently</span>
              <span className="block">Asked</span>
              <span className="block text-[#0086D9]">Questions</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-[#64748B]">
              Quick, honest answers about timelines, rankings, ads, websites, and what is included in your free SEO audit.
            </p>
          </div>
          <div className="lg:col-span-7">
            <FaqAccordion items={data?.faqs || []} />
          </div>
        </div>
      </section>

      {/* 7. READY TO BE DISCOVERED? CTA (Image + 2 CTAs) */}
      <section className="bg-white pb-20 pt-6">
        <div className="container-site">
          <div className="grid overflow-hidden rounded-3xl bg-[#062450] text-white lg:grid-cols-12">
            {/* Left Copy & 2 CTAs */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14 lg:col-span-7 lg:py-16">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {finalCta.heading || 'Ready to be'}{' '}
                <span className="text-[#F77A09]">{finalCta.headingHighlight || 'discovered?'}</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
                {finalCta.description ||
                  'Tell us about your website and goals. Let us help you turn organic visibility into enquiries.'}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  to={finalCta.primaryLink || '/contact'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:w-auto sm:text-base"
                >
                  {finalCta.primaryLabel || 'Contact Us'} <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to={finalCta.secondaryLink || '/pricing'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/75 bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#062450] sm:w-auto sm:text-base"
                >
                  {finalCta.secondaryLabel || 'View Pricing'}
                </Link>
              </div>
            </div>

            {/* Right Editorial Photo */}
            <div className="relative min-h-[260px] lg:col-span-5">
              <img
                src={finalCta.imageUrl || '/images/agency-team.jpg'}
                alt="SEO Agency Discover team collaborating"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
