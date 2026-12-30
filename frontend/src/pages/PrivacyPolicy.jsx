import { Link } from 'react-router-dom';
import { SEOHead } from '../components/common/SEOHead';
import { useSettings } from '../context/SettingsContext';

export default function PrivacyPolicy() {
  const { settings } = useSettings();
  const brandName = settings?.brandName || 'SEO Agency Discover';
  const email = settings?.contact?.email || 'info@seoagencydiscover.in';

  return (
    <>
      <SEOHead
        title={`Privacy Policy | ${brandName}`}
        description={`Read how ${brandName} collects, uses, and protects your enquiry and contact information.`}
      />

      <section className="bg-[#E3F3FD] py-16 lg:py-20">
        <div className="container-site max-w-4xl">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-[#062450] sm:text-5xl">
            Privacy <span className="text-[#0086D9]">Policy</span>
          </h1>
          <p className="mt-3 text-sm font-medium text-[#475569]">
            Last updated: December 2026
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-site max-w-4xl space-y-8 text-[15px] leading-relaxed text-[#334155]">
          <div>
            <h2 className="text-2xl font-bold text-[#062450]">1. Information We Collect</h2>
            <p className="mt-2">
              When you submit a contact form, request an SEO audit, or create an optional account on {brandName}, we collect only the details you provide, such as your name, email address, phone number, website URL, selected service, and project message.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">2. How We Use Your Information</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>To review your website and respond to your SEO audit or consultation enquiry.</li>
              <li>To share service details, proposals, and follow-up updates you request.</li>
              <li>To improve our website performance, security, and client experience.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">3. Data Protection & Sharing</h2>
            <p className="mt-2">
              We do not sell, rent, or trade your personal information to third parties. Access to submitted enquiries is strictly restricted to authorized team members responsible for responding to your request.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">4. Cookies & Sessions</h2>
            <p className="mt-2">
              We use essential session cookies only to keep optional customer or administrative sign-ins secure. You can browse our public website and submit enquiries without creating an account.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#062450]">5. Your Rights & Contact</h2>
            <p className="mt-2">
              You may request to update or delete your submitted information at any time by emailing{' '}
              <a href={`mailto:${email}`} className="font-semibold text-[#0086D9] underline">
                {email}
              </a>{' '}
              or reaching out via our{' '}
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
