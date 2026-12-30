import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';

export default function CaseStudyDetail() {
  const { slug } = useParams();
  const [study, setStudy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    publicApi
      .getCaseStudy(slug)
      .then((res) => setStudy(res))
      .catch(() => setStudy(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingState label="Loading case study..." />;
  if (!study) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="text-2xl font-bold text-[#062450]">Case Study Not Found</h1>
        <Link to="/" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEOHead title={`${study.title} | SEO Pro`} description={study.challenge} />
      <section className="bg-[#062450] py-16 text-white">
        <div className="container-site max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{study.industry}</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{study.timeframe}</span>
            {study.isDemo && (
              <span className="rounded-full bg-[#F77A09] px-3 py-1 text-xs font-bold">
                Illustrative Demo Framework
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">{study.title}</h1>
          <p className="mt-2 text-sm text-slate-300">Client: {study.client}</p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-site max-w-4xl space-y-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-card border border-[#E2E8F0] bg-[#F4F7FB] p-6">
              <h2 className="text-lg font-bold text-[#062450]">The Challenge</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">{study.challenge}</p>
            </div>
            <div className="rounded-card border border-[#E2E8F0] bg-[#F4F7FB] p-6">
              <h2 className="text-lg font-bold text-[#062450]">The Strategy</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">{study.strategy}</p>
            </div>
          </div>

          {study.chartData?.length > 0 && (
            <div className="rounded-card border border-[#E2E8F0] bg-white p-6">
              <h2 className="mb-4 text-lg font-bold text-[#062450]">
                {study.isDemo ? 'Illustrative Growth Curve (Sample Data)' : 'Organic Visibility Trend'}
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={study.chartData}>
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="traffic" stroke="#0086D9" strokeWidth={3} fill="#0086D9" fillOpacity={0.14} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="rounded-card border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#062450]">Key Outcomes</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
              {(study.results || []).map((r) => (
                <li key={r} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0086D9]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center pt-4">
            <Link to="/contact?type=seo_audit" className="btn-primary">
              Request Your Free SEO Audit <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
