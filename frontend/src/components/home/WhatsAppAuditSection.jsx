import { useState } from 'react';
import { Mail, MessageCircle, Phone, ArrowRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

const IMPROVEMENT_OPTIONS = [
  'Organic traffic & SEO',
  'Local visibility',
  'Google Ads / Meta Ads',
  'Website / Shopify development',
  'Other growth goals',
];

export function WhatsAppAuditSection({ data = {} }) {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState(IMPROVEMENT_OPTIONS[0]);

  const contact = settings?.contact || {};
  const phone1 = contact.phone || '+91 83970 43288';
  const phone2 = contact.phone2 || '+91 63976 88794';
  const emailAddr = contact.email || 'info@seoagencydiscover.in';
  const waNumber = (contact.whatsapp || '918397043288').replace(/\D/g, '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      'Hi SEO Agency Discover! I would like to request my free 27-point SEO audit.',
      name ? `Name: ${name}` : '',
      website ? `Website: ${website}` : '',
      email ? `Email: ${email}` : '',
      goal ? `Goal: ${goal}` : '',
    ].filter(Boolean);
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="bg-[#062450] py-20 text-white lg:py-24">
      <div className="container-site grid items-center gap-12 lg:grid-cols-12">
        {/* Left Copy & Contact Details */}
        <div className="lg:col-span-6">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#F77A09]">
            {data.eyebrow || '07 / Your next move'}
          </span>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
            {data.heading || 'Ready to be'}{' '}
            <span className="text-[#F77A09]">{data.headingHighlight || 'discovered?'}</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">
            {data.description ||
              'Request your free 27-point SEO audit. Tell us about your website and the goals you want to achieve, so we can identify the next opportunities for growth.'}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={`tel:${phone1.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Phone className="h-4 w-4 text-[#F77A09]" /> {phone1}
            </a>
            <a
              href={`tel:${phone2.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Phone className="h-4 w-4 text-[#F77A09]" /> {phone2}
            </a>
            <a
              href={`mailto:${emailAddr}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Mail className="h-4 w-4 text-[#38BDF8]" /> {emailAddr}
            </a>
          </div>
        </div>

        {/* Right WhatsApp Free Audit Form Card */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white p-7 text-[#062450] sm:p-9"
          >
            <h3 className="text-2xl font-extrabold text-[#062450]">
              {data.formHeading || 'Request your free audit'}
            </h3>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">Your name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">Website URL *</label>
                <input
                  type="text"
                  required
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">Email (optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">
                  What do you want to improve?
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="input-field"
                >
                  {IMPROVEMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06]"
            >
              <MessageCircle className="h-4 w-4" />
              {data.buttonLabel || 'Send request on WhatsApp'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#64748B]">
              Opens WhatsApp with your details. Review the message before sending. This form does not store submissions.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
