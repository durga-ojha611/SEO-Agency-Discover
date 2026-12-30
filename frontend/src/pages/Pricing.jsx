import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Minus } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { FaqAccordion } from '../components/common/FaqAccordion';
import { LoadingState } from '../components/common/LoadingState';
import { CardCarousel } from '../components/common/CardCarousel';
import { useLiveSync } from '../hooks/useLiveSync';

const ROADMAP = [
  {
    step: '01',
    accentText: 'text-[#0086D9]',
    title: 'Audit and Foundation',
    desc: 'We review your website end to end, map high-intent keywords, and resolve technical blockers that hold back rankings.',
    deliverables: [
      'Full technical and indexing audit',
      'Keyword and competitor intent map',
      'Priority quick-win fixes deployed',
    ],
  },
  {
    step: '02',
    accentText: 'text-[#F77A09]',
    title: 'On-Page and Content',
    desc: 'Core service and landing pages are sharpened around search intent while structured internal links and content plans go live.',
    deliverables: [
      'Metadata and heading optimization',
      'Schema and local profile updates',
      'Content briefs and page refreshes',
    ],
  },
  {
    step: '03',
    accentText: 'text-[#062450]',
    title: 'Authority and Momentum',
    desc: 'With clean foundations in place, we build authority, track enquiry trends, and refine the roadmap for compounding growth.',
    deliverables: [
      'Authority and outreach execution',
      'Ranking and conversion review',
      'Next-quarter growth roadmap',
    ],
  },
];

function formatBillingPeriod(period) {
  if (!period) return '';
  return period.replace(/^\/\s*/, 'per ').trim();
}

export default function Pricing() {
  const [plans, setPlans] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPricing = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getPricing().catch(() => []),
      publicApi.getFaqs('pricing').catch(() => []),
      publicApi.getPage('pricing').catch(() => null),
    ])
      .then(([p, f, pg]) => {
        setPlans(p);
        setFaqs(f);
        setPageData(pg);
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadPricing(true);
  }, [loadPricing]);

  useLiveSync(['pages', 'pricing', 'faqs'], () => loadPricing(false));

  if (loading) return <LoadingState label="Loading pricing plans..." />;

  const sec = {};
  (pageData?.sections || []).forEach((s) => {
    sec[s.key || s.type] = s.data;
  });
  const hero = sec.hero || {};
  const plansHeader = sec.plansHeader || {};
  const compareHeader = sec.compareHeader || {};
  const roadmapData = sec.roadmap || {};
  const faqHeader = sec.faqHeader || {};
  const cta = sec.cta || {};

  const roadmapItems = (roadmapData.steps?.length ? roadmapData.steps : ROADMAP).map((item, idx) => {
    const base = ROADMAP[idx % ROADMAP.length];
    const delivs = Array.isArray(item.deliverables)
      ? item.deliverables
      : typeof item.deliverables === 'string' && item.deliverables.trim()
      ? item.deliverables.split('\n').map((l) => l.trim()).filter(Boolean)
      : base.deliverables;
    return {
      step: base.step,
      accentText: base.accentText,
      title: item.title || base.title,
      desc: item.desc || base.desc,
      deliverables: delivs,
    };
  });

  const featureRows = Array.from(
    new Set(plans.flatMap((p) => (p.comparison || []).map((c) => c.feature)))
  );

  const renderCell = (val, isHighlighted) => {
    if (val === 'true') {
      return (
        <span
          className={`mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full ${
            isHighlighted ? 'bg-[#0086D9] text-white' : 'bg-[#E3F3FD] text-[#0086D9]'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.75]" />
        </span>
      );
    }
    if (val === 'false' || !val) {
      return <Minus className="mx-auto h-4 w-4 text-[#CBD5E1]" />;
    }
    return (
      <span
        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
          isHighlighted
            ? 'bg-white text-[#062450] ring-1 ring-[#BFE3FA]'
            : 'bg-[#F4F7FB] text-[#062450]'
        }`}
      >
        {val}
      </span>
    );
  };

  return (
    <>
      <SEOHead
        title="SEO Pricing Plans | Starter, Growth & Custom Enterprise"
        description="Transparent monthly SEO packages tailored for small businesses, growing brands, and enterprise teams."
      />

      {/* Hero with White Background */}
      <section className="bg-white pb-6 pt-10 text-center lg:pb-8 lg:pt-12">
        <div className="container-site max-w-4xl">
          <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
            {hero.eyebrow || 'Pricing Plans'}
          </p>
          <h1 className="mt-2.5 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-6xl">
            {hero.heading || 'SEO Plans for'}{' '}
            <span className="text-[#0086D9]">{hero.headingHighlight || 'Different Stages of Growth'}</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
            {hero.description || 'Clear deliverables and honest monthly scopes built around your website, competition, and lead goals.'}
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="bg-white pb-20 pt-8">
        <div className="container-site">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] text-[#062450] sm:text-4xl lg:text-5xl">
              {plansHeader.heading || 'Choose the'}{' '}
              <span className="text-[#F77A09]">{plansHeader.headingHighlight || 'Right Package'}</span>
            </h2>
          </div>

          <CardCarousel
            items={plans}
            visibleCount={3}
            gridClassName="grid gap-7 lg:grid-cols-3 lg:items-stretch"
            itemWidthClass="w-[88%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)]"
            renderItem={(plan) => (
              <div
                key={plan._id}
                className={`relative flex h-full flex-col rounded-2xl p-8 ${
                  plan.highlighted
                    ? 'border-2 border-[#0086D9] bg-[#F4FAFE]'
                    : 'border border-[#E2E8F0] bg-white'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#F77A09] px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
                    {plan.badge}
                  </span>
                )}
                <p className="text-sm font-bold text-[#F77A09]">{plan.subtitle}</p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#062450] sm:text-3xl">
                  {plan.name}
                </h3>
                <div className="mt-6 flex flex-wrap items-baseline gap-2">
                  {plan.price != null ? (
                    <>
                      <span className="text-4xl font-extrabold text-[#062450] sm:text-[42px]">
                        {plan.currencySymbol || '₹'}
                        {plan.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm font-semibold text-[#64748B]">
                        {formatBillingPeriod(plan.billingPeriod)}
                      </span>
                    </>
                  ) : (
                    <span className="text-4xl font-extrabold text-[#062450] sm:text-[42px]">
                      {plan.customLabel || 'Custom Quote'}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  {plan.description}
                </p>
                <ul className="mt-6 flex-1 space-y-3.5 border-t border-[#E2E8F0] pt-6 text-sm text-[#062450]">
                  {(plan.features || []).map((f) => (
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
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                    plan.highlighted
                      ? 'bg-[#F77A09] text-white hover:bg-[#DF6C06]'
                      : 'border border-[#062450] bg-white text-[#062450] hover:bg-[#062450] hover:text-white'
                  }`}
                >
                  {plan.ctaLabel || 'Choose Plan'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          />
        </div>
      </section>

      {/* Feature Comparison Table */}
      {featureRows.length > 0 && (
        <section className="bg-[#F4F7FB] py-20">
          <div className="container-site max-w-6xl">
            <div className="mb-10 text-center">
              <p className="text-base font-extrabold tracking-wide text-[#F77A09] sm:text-lg">
                {compareHeader.eyebrow || 'Full Breakdown'}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#062450] sm:text-4xl lg:text-5xl">
                {compareHeader.heading || 'Compare'}{' '}
                <span className="text-[#0086D9]">{compareHeader.headingHighlight || 'Every Detail'}</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base text-[#334155]">
                {compareHeader.description || 'See exactly what is included inside each monthly package before you choose.'}
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0]">
                    <th className="w-[34%] bg-[#062450] px-6 py-6 align-bottom text-base font-bold text-white">
                      Deliverable
                    </th>
                    {plans.map((p) => (
                      <th
                        key={p._id}
                        className={`w-[22%] px-5 py-6 text-center align-top ${
                          p.highlighted ? 'bg-[#0086D9] text-white' : 'bg-[#062450] text-white'
                        }`}
                      >
                        <div className="text-base font-extrabold">{p.name}</div>
                        <div
                          className={`mt-1.5 text-sm font-semibold ${
                            p.highlighted ? 'text-white/95' : 'text-[#7CCBFF]'
                          }`}
                        >
                          {p.price != null
                            ? `${p.currencySymbol || '₹'}${p.price.toLocaleString('en-IN')} ${formatBillingPeriod(p.billingPeriod)}`
                            : p.customLabel || 'Custom Quote'}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {featureRows.map((feature, idx) => (
                    <tr
                      key={feature}
                      className={idx % 2 === 1 ? 'bg-[#FAFBFD]' : 'bg-white'}
                    >
                      <td className="px-6 py-4 font-semibold text-[#062450]">{feature}</td>
                      {plans.map((p) => {
                        const found = (p.comparison || []).find((c) => c.feature === feature);
                        return (
                          <td
                            key={p._id}
                            className={`px-5 py-4 text-center ${
                              p.highlighted ? 'bg-[#EBF6FD]/70' : ''
                            }`}
                          >
                            {renderCell(found?.value, p.highlighted)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {/* Action row */}
                  <tr className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
                    <td className="px-6 py-5 text-sm font-bold text-[#062450]">
                      Ready to get started?
                    </td>
                    {plans.map((p) => (
                      <td
                        key={p._id}
                        className={`px-4 py-5 text-center ${
                          p.highlighted ? 'bg-[#EBF6FD]' : ''
                        }`}
                      >
                        <Link
                          to={
                            p.price != null
                              ? `/contact?plan=${p.slug}&type=consultation`
                              : '/contact?type=custom_quote'
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                            p.highlighted
                              ? 'bg-[#F77A09] text-white hover:bg-[#DF6C06]'
                              : 'border border-[#062450] bg-white text-[#062450] hover:bg-[#062450] hover:text-white'
                          }`}
                        >
                          {p.ctaLabel || 'Choose Plan'} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Your First 90 Days */}
      <section className="bg-[#FAF9F6] py-20 lg:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-base font-extrabold tracking-wide text-[#F77A09] sm:text-lg">
              {roadmapData.eyebrow || 'Clear Execution Plan'}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#062450] sm:text-4xl lg:text-5xl">
              {roadmapData.heading || 'Your First'}{' '}
              <span className="text-[#F77A09]">{roadmapData.headingHighlight || '90 Days'}</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#334155]">
              {roadmapData.description || 'A structured rollout so you always know what is being worked on and what comes next.'}
            </p>
          </div>

          <div className="mt-14 grid gap-7 lg:grid-cols-3">
            {roadmapItems.map((r) => (
              <div
                key={r.step}
                className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-8"
              >
                <span className={`text-5xl font-extrabold leading-none tracking-tight ${r.accentText}`}>
                  {r.step}
                </span>
                <h3 className="mt-6 text-2xl font-extrabold text-[#062450]">{r.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">{r.desc}</p>
                <ul className="mt-6 flex-1 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-sm font-medium text-[#062450]">
                  {r.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${r.accentText}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs (Same Split Layout as Home Page) */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-site grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="mb-2 text-base font-extrabold tracking-wide text-[#F77A09] sm:mb-3 sm:text-xl">
              {faqHeader.eyebrow || 'Pricing FAQ'}
            </p>
            <h2 className="text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] text-[#062450] sm:text-5xl lg:text-[68px]">
              <span className="block">Frequently</span>
              <span className="block">Asked</span>
              <span className="block text-[#0086D9]">Questions</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-[#64748B]">
              {faqHeader.description || 'Quick, honest answers about packages, deliverables, billing flexibility, and custom SEO scopes.'}
            </p>
          </div>
          <div className="lg:col-span-7">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>

      {/* Custom Quote CTA */}
      <section className="bg-white pb-16 pt-4">
        <div className="container-site">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#062450] px-8 py-9 text-center text-white sm:px-10 sm:py-10 lg:flex-row lg:px-12 lg:text-left">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
                {cta.heading || 'Need a custom'}{' '}
                <span className="text-[#F77A09]">{cta.headingHighlight || 'SEO plan?'}</span>
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                {cta.description || 'Tell us about your website and goals for a tailored proposal.'}
              </p>
            </div>
            <Link
              to={cta.buttonLink || '/contact?type=custom_quote'}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:text-base"
            >
              {cta.buttonLabel || 'Request Custom Quote'} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
