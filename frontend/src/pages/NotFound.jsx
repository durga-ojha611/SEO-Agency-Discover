import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';

export default function NotFound() {
  return (
    <div className="container-site flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <SEOHead title="Page Not Found | SEO Pro" noindex />
      <p className="text-6xl font-extrabold text-[#F77A09]">404</p>
      <h1 className="mt-4 text-3xl font-extrabold text-[#062450]">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-[#64748B]">
        The page you are looking for may have been moved or no longer exists.
      </p>
      <Link to="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" /> Back to Homepage
      </Link>
    </div>
  );
}
