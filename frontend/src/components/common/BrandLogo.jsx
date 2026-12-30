import { Link } from 'react-router-dom';

export function BrandLogo({ brandName = 'SEO Agency Discover', logoUrl = '/images/logo.jpg', light = false, to = '/' }) {
  const effectiveLogo = logoUrl || '/images/logo.jpg';

  const content = (
    <span
      className={`inline-flex items-center ${
        light ? 'rounded-xl bg-white px-2.5 py-1.5' : ''
      }`}
    >
      <img
        src={effectiveLogo}
        alt={`${brandName} logo`}
        className={`w-auto object-contain ${
          light ? 'h-14 sm:h-16' : 'h-[68px] sm:h-[84px] lg:h-[96px] xl:h-[112px]'
        }`}
      />
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none" aria-label={brandName}>
      {content}
    </Link>
  );
}
