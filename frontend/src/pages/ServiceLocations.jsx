import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function ServiceLocations() {
  const { serviceSlug } = useParams();
  const [service, setService] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback((showLoader = false) => {
    if (showLoader) {
      setLoading(true);
      setError('');
    }
    return Promise.all([
      publicApi.getService(serviceSlug),
      publicApi.getLocations().catch(() => []),
    ])
      .then(([svc, locs]) => {
        setService(svc);
        setLocations(locs || []);
      })
      .catch(() => {
        setError('This service could not be found.');
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, [serviceSlug]);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  useLiveSync(['services', 'locations'], () => loadData(false));

  if (loading) return <LoadingState label="Loading locations..." />;

  if (error || !service) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="text-3xl font-extrabold text-[#062450]">Service Not Found</h1>
        <p className="mt-2 text-base text-[#64748B]">{error}</p>
        <Link
          to="/locations"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F77A09] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#DF6C06]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Our Services
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={`${service.title} Locations | SEO Agency Discover`}
        description={`Choose a location to view ${service.title} details.`}
      />

      {/* Clean Centered White Hero */}
      <section className="bg-white pb-8 pt-8 text-center sm:pt-10 lg:pb-10 lg:pt-12">
        <div className="container-site max-w-4xl">
          <Link
            to="/locations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0086D9] transition hover:text-[#F77A09]"
          >
            <ArrowLeft className="h-4 w-4" /> All Services
          </Link>

          <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[58px]">
            {service.title} <span className="text-[#0086D9]">Locations</span>
          </h1>
        </div>
      </section>

      {/* Location-Only Cards Grid */}
      <section className="bg-[#FAF9F6] py-14 lg:py-20">
        <div className="container-site">
          {locations.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-base font-medium text-[#64748B]">
                No locations have been added yet.
              </p>
            </div>
          ) : (
            <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {locations.map((loc) => (
                <Link
                  key={loc._id || loc.slug}
                  to={`/locations/${service.slug}/${loc.slug}`}
                  className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#0086D9]"
                >
                  <div className="overflow-hidden border-b border-[#E2E8F0] bg-[#F4F7FB]">
                    <img
                      src={loc.imageUrl || '/images/local-seo-map.jpg'}
                      alt={loc.name}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 px-5 py-5 text-center">
                    <MapPin className="h-5 w-5 shrink-0 text-[#0086D9] transition-colors group-hover:text-[#F77A09]" />
                    <h2 className="text-xl font-extrabold text-[#062450] transition-colors group-hover:text-[#0086D9]">
                      {loc.name}
                    </h2>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Locations FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="locations"
        eyebrow="Locations FAQ"
        description="Answers about how we deliver our services across cities and regions in India."
        bgClass="bg-white"
      />
    </>
  );
}
