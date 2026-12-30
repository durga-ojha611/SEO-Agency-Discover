import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { publicApi } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { SEOHead } from '../components/common/SEOHead';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

const FOLLOW_UP_STEPS = [
  {
    step: '01',
    timing: 'Same Day',
    accentBg: 'bg-[#E3F3FD]',
    accentText: 'text-[#0086D9]',
    title: 'Manual Website Review',
    desc: 'A strategist personally reviews your website structure, search visibility, and top technical signals.',
    points: [
      'Indexing and crawlability check',
      'Mobile usability and page speed snapshot',
      'Key on-page gaps on main pages',
    ],
  },
  {
    step: '02',
    timing: '24 to 48 Hours',
    accentBg: 'bg-[#FFF1E4]',
    accentText: 'text-[#F77A09]',
    title: 'Clear Written Findings',
    desc: 'You receive honest observations by email explaining what holds your site back and what to fix first.',
    points: [
      'Prioritized quick-win checklist',
      'Realistic growth opportunities',
      'Recommended service and budget fit',
    ],
  },
  {
    step: '03',
    timing: 'Optional Call',
    accentBg: 'bg-[#E8EEF6]',
    accentText: 'text-[#062450]',
    title: 'Focused Strategy Walkthrough',
    desc: 'If you want to go deeper, we hop on a brief call to discuss timelines, goals, and next steps.',
    points: [
      'Direct answers with an SEO specialist',
      'Clear 90-day roadmap overview',
      'No pressure or long-term lock-in',
    ],
  },
];

export default function Contact() {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [plans, setPlans] = useState([]);
  const [pageData, setPageData] = useState(null);

  const queryType = searchParams.get('type');
  const queryPlan = searchParams.get('plan');
  const queryWebsite = searchParams.get('website') || '';
  const defaultType = ['seo_audit', 'consultation', 'general', 'custom_quote'].includes(queryType)
    ? queryType
    : 'seo_audit';

  const loadContact = useCallback(() => {
    return Promise.all([
      publicApi.getServices().catch(() => []),
      publicApi.getPricing().catch(() => []),
      publicApi.getPage('contact').catch(() => null),
    ]).then(([s, p, pg]) => {
      setServices(s);
      setPlans(p);
      setPageData(pg);
    });
  }, []);

  useEffect(() => {
    loadContact();
  }, [loadContact]);

  useLiveSync(['pages', 'services', 'pricing', 'settings'], loadContact);

  const sec = {};
  (pageData?.sections || []).forEach((s) => {
    sec[s.key || s.type] = s.data;
  });
  const hero = sec.hero || {};
  const followUp = sec.followUp || {};
  const mapHeader = sec.mapHeader || {};
  const followItems = (followUp.steps?.length ? followUp.steps : FOLLOW_UP_STEPS).map((item, idx) => {
    const base = FOLLOW_UP_STEPS[idx % FOLLOW_UP_STEPS.length];
    const pts = Array.isArray(item.points)
      ? item.points
      : typeof item.points === 'string' && item.points.trim()
      ? item.points.split('\n').map((l) => l.trim()).filter(Boolean)
      : base.points;
    return {
      step: base.step,
      accentBg: base.accentBg,
      accentText: base.accentText,
      timing: item.timing || base.timing,
      title: item.title || base.title,
      desc: item.desc || base.desc,
      points: pts,
    };
  });

  const matchedPlan = queryPlan
    ? plans.find((p) => p.slug === queryPlan.toLowerCase())?.name || queryPlan
    : '';

  const contact = settings?.contact || {};
  const mapQuery = encodeURIComponent(
    (contact.address || 'Delhi NCR, India').replace(/\//g, ' ')
  );
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=11&ie=UTF8&iwloc=&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <>
      <SEOHead
        title="Contact Us & Free SEO Audit | SEO Agency Discover"
        description="Request a free manual SEO audit or reach our team directly to discuss your website and growth goals."
      />

      {/* Contact Hero & Form */}
      <section className="bg-white py-14 lg:py-20">
        <div className="container-site grid items-start gap-12 lg:grid-cols-12">
          {/* Left Info */}
          <div className="lg:col-span-5">
            <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
              {hero.eyebrow || 'Contact Us'}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[56px]">
              {hero.heading || 'Let’s Grow Your'}{' '}
              <span className="text-[#0086D9]">{hero.headingHighlight || 'Search Visibility.'}</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#334155]">
              {hero.description || 'Share your website and business goals. Request a free initial SEO audit or send an enquiry directly.'}
            </p>

            <div className="mt-9 space-y-4">
              {contact.email && (
                <div className="flex items-start gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F3FD] text-[#0086D9]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Email Us
                    </p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-0.5 block text-[15px] font-semibold text-[#062450] hover:text-[#0086D9]"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              {(contact.phone || contact.phone2) && (
                <div className="flex items-start gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F3FD] text-[#0086D9]">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Call Us
                    </p>
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                        className="mt-0.5 block text-[15px] font-semibold text-[#062450] hover:text-[#0086D9]"
                      >
                        {contact.phone}
                      </a>
                    )}
                    {contact.phone2 && (
                      <a
                        href={`tel:${contact.phone2.replace(/\s+/g, '')}`}
                        className="mt-0.5 block text-[15px] font-semibold text-[#062450] hover:text-[#0086D9]"
                      >
                        {contact.phone2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {contact.address && (
                <div className="flex items-start gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F3FD] text-[#0086D9]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Office
                    </p>
                    <p className="mt-0.5 text-[15px] font-semibold text-[#062450]">
                      {contact.address}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 rounded-2xl bg-[#062450] p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7CCBFF]">
                <Clock className="h-4 w-4" /> Working Hours
              </div>
              <p className="mt-2 text-base font-semibold">
                {contact.workingHours || 'Mon to Sat: 9:00 AM to 7:00 PM IST'}
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-9 lg:col-span-7">
            <h2 className="text-2xl font-extrabold text-[#062450] sm:text-3xl">
              {defaultType === 'seo_audit'
                ? hero.formHeading || 'Request Your Free SEO Audit'
                : 'Send Us a Message'}
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              {hero.formSubtitle || 'Every submission is reviewed directly by our SEO team.'}
            </p>
            <div className="mt-7">
              <EnquiryForm
                services={services}
                plans={plans}
                defaultType={defaultType}
                defaultPlan={matchedPlan}
                defaultWebsite={queryWebsite}
                source={queryPlan ? 'pricing' : 'contact'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Follow-Up Process */}
      <section className="bg-[#FAF9F6] py-20 lg:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
              {followUp.eyebrow || 'What Happens Next'}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-[#062450] sm:text-4xl lg:text-5xl">
              {followUp.heading || 'Our Simple'}{' '}
              <span className="text-[#0086D9]">{followUp.headingHighlight || 'Follow-Up Process'}</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[#334155]">
              {followUp.description || 'From your first message to a clear growth plan, here is exactly how we respond.'}
            </p>
          </div>

          <div className="mt-14 grid gap-7 lg:grid-cols-3">
            {followItems.map((item) => (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`text-5xl font-extrabold leading-none tracking-tight ${item.accentText}`}
                  >
                    {item.step}
                  </span>
                  <span
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${item.accentBg} ${item.accentText}`}
                  >
                    {item.timing}
                  </span>
                </div>
                <h3 className="mt-6 text-2xl font-extrabold text-[#062450]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">{item.desc}</p>
                <ul className="mt-6 flex-1 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-sm font-medium text-[#062450]">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${item.accentText}`} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Google Maps Location */}
      <section className="bg-white py-20">
        <div className="container-site">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
                {mapHeader.eyebrow || 'Our Location'}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#062450] sm:text-4xl lg:text-5xl">
                {mapHeader.heading || 'Find Us on'}{' '}
                <span className="text-[#0086D9]">{mapHeader.headingHighlight || 'Google Maps'}</span>
              </h2>
              <p className="mt-2 text-base text-[#334155]">
                {contact.address || 'Delhi / NCR, India'}
              </p>
            </div>
            <a
              href={mapOpenUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#062450] bg-white px-6 py-3 text-sm font-bold text-[#062450] transition hover:bg-[#062450] hover:text-white"
            >
              Open in Google Maps
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6]">
            <iframe
              title="SEO Agency Discover Office Location"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[290px] w-full border-0 sm:h-[380px] lg:h-[440px]"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* Contact FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="contact"
        eyebrow="Contact FAQ"
        description="Helpful answers about reaching our team, audit timelines, and next steps."
        bgClass="bg-[#FAF9F6]"
      />
    </>
  );
}
