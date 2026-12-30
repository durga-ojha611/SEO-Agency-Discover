import { Link } from 'react-router-dom';
import { SEOHead } from '../components/common/SEOHead';
import { useSettings } from '../context/SettingsContext';

export default function TermsConditions() {
  const { settings } = useSettings();
  const brandName = settings?.brandName || 'SEO Agency Discover';
  const email = settings?.contact?.email || 'info@seoagencydiscover.in';

  return (
    <>
      <SEOHead
        title={`Terms & Conditions | ${brandName}`}
        description={`Review the terms and conditions for using ${brandName}'s website, SEO audits, and marketing services.`}
      />

      <section className="bg-[#E3F3FD] py-16 lg:py-20">
        <div className="container-site max-w-4xl">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-[#062450] sm:text-5xl">
            Terms &amp; <span className="text-[#0086D9]">Conditions</span>
          </h1>
          <p className="mt-3 text-sm font-medium text-[#475569]">
            Last updated: December 2026
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-site max-w-4xl space-y-8 text-[15px] leading-relaxed text-[#334155]">
          <div>
            <h2 className="text-2xl font-bold text-[#062450]">1. Use of Website</h2>
            <p className="mt-2">
              By accessing or using the {brandName} website, you agree to use it only for lawful purposes and in a way that does not infringe the rights of others or disrupt the site’s availability.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">2. Free SEO Audits & Enquiries</h2>
            <p className="mt-2">
              Free initial SEO audits provide high-level manual observations based on publicly accessible pages. Submitting an enquiry does not create a binding service agreement until both parties agree on scope and pricing in writing.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">3. SEO Performance Disclaimer</h2>
            <p className="mt-2">
              No agency controls search engine algorithms or guarantees a specific ranking position. Our work follows sustainable technical, content, and authority best practices focused on long-term visibility and business enquiries.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">4. Pricing & Deliverables</h2>
            <p className="mt-2">
              Displayed package prices and features serve as indicative scopes. Final timelines, deliverables, and payment terms are confirmed inside the approved client proposal or service agreement.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">5. Intellectual Property</h2>
            <p className="mt-2">
              All content, branding, copy, and visual assets published on this website belong to {brandName} unless stated otherwise and may not be reproduced without written permission.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">6. Contact Information</h2>
            <p className="mt-2">
              For questions about these Terms &amp; Conditions, please contact us at{' '}
              <a href={`mailto:${email}`} className="font-semibold text-[#0086D9] underline">
                {email}
              </a>{' '}
              or visit our{' '}
              <Link to="/contact" className="font-semibold text-[#0086D9] underline">
                Contact page
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
