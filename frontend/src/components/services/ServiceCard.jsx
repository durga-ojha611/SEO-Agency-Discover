import { Link } from 'react-router-dom';
import { getServiceIcon } from '../../utils/icons';

export function ServiceCard({ service }) {
  const Icon = getServiceIcon(service.icon);
  return (
    <Link
      to={`/locations/${service.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0086D9]/40"
    >
      {/* Top Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F7FB]">
        <img
          src={service.imageUrl || '/images/seo-workspace.jpg'}
          alt={service.imageAlt || service.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Centered Overlapping Circular Icon Badge */}
      <div className="relative z-10 -mt-8 flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0086D9] ring-1 ring-[#E2E8F0] transition-colors duration-300 group-hover:bg-[#0086D9] group-hover:text-white group-hover:ring-[#0086D9]">
          <Icon className="h-7 w-7 stroke-[1.75]" />
        </span>
      </div>

      {/* Centered Content */}
      <div className="flex flex-1 flex-col items-center px-4 pb-7 pt-4 text-center sm:px-5">
        <h3 className="w-full text-[16px] font-extrabold tracking-tight text-[#062450] transition-colors group-hover:text-[#0086D9] sm:text-[17px] sm:whitespace-nowrap">
          {service.title}
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#64748B]">
          {service.shortDescription}
        </p>
        <span className="mt-5 inline-flex items-center text-sm font-bold text-[#0086D9] transition-colors group-hover:text-[#F77A09]">
          Explore service
        </span>
      </div>
    </Link>
  );
}
