const REASONS = [
  {
    num: '01',
    accent: 'text-[#0086D9]',
    title: 'Focused on Real Business Outcomes',
    desc: 'Every audit, page update, and campaign is prioritized around qualified enquiries and long-term revenue, not vanity traffic graphs.',
  },
  {
    num: '02',
    accent: 'text-[#F77A09]',
    title: 'Honest, Plain-English Communication',
    desc: 'No confusing jargon or unrealistic promises. You always know what we recommend, why it matters, and what results to expect.',
  },
  {
    num: '03',
    accent: 'text-[#062450]',
    title: 'Clear Monthly Reporting',
    desc: 'Every update connects completed technical, content, and outreach tasks directly to search visibility and incoming leads.',
  },
  {
    num: '04',
    accent: 'text-[#0086D9]',
    title: 'Direct Access to Specialists',
    desc: 'Work straight with the strategists, writers, and technical leads executing your growth alongside your internal team.',
  },
];

export function WhyChooseUsSection({ bgClass = 'bg-[#FAF9F6]' }) {
  return (
    <section className={`${bgClass} py-20 lg:py-24`}>
      <div className="container-site grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
            Why Choose Us
          </p>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[#062450] sm:text-5xl">
            A Partner Built for{' '}
            <span className="text-[#0086D9]">Steady Growth.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#334155]">
            We combine clean technical execution, sharp content thinking, and accountable reporting so you get clarity at every step.
          </p>
          <div className="mt-8 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-1.5">
            <img
              src="/images/hero-editorial-bottom.jpg"
              alt="SEO strategists discussing a client growth roadmap"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-xl object-cover object-top"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {REASONS.map((item) => (
            <div
              key={item.num}
              className="flex items-start gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7"
            >
              <span
                className={`shrink-0 text-3xl font-extrabold leading-none tracking-tight sm:text-4xl ${item.accent}`}
              >
                {item.num}
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-[#062450] sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155] sm:text-[15px]">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
