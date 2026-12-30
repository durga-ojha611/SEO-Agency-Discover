import { useCallback, useEffect, useState } from 'react';
import { publicApi } from '../../services/api';
import { FaqAccordion } from './FaqAccordion';
import { useLiveSync } from '../../hooks/useLiveSync';

export function PageFaqSection({
  page,
  eyebrow = 'FAQ',
  description = 'Clear, honest answers to the most common questions about how we work.',
  bgClass = 'bg-white',
  borderTop = false,
  containerClassName = 'container-site',
}) {
  const [faqs, setFaqs] = useState([]);

  const loadFaqs = useCallback(() => {
    return publicApi
      .getFaqs(page)
      .then((res) => setFaqs(res || []))
      .catch(() => setFaqs([]));
  }, [page]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  useLiveSync(['faqs'], loadFaqs);

  if (!faqs.length) return null;

  return (
    <section className={`${bgClass} ${borderTop ? 'border-t border-[#E2E8F0]' : ''} py-16 lg:py-24`}>
      <div className={`${containerClassName} grid items-start gap-12 lg:grid-cols-12`}>
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <p className="mb-2 text-base font-extrabold tracking-wide text-[#F77A09] sm:mb-3 sm:text-xl">
            {eyebrow}
          </p>
          <h2 className="text-3xl font-extrabold leading-[1.08] tracking-normal text-[#062450] sm:text-5xl lg:text-[58px]">
            <span className="block">Frequently</span>
            <span className="block">Asked</span>
            <span className="block text-[#0086D9]">Questions</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#64748B] sm:text-lg">
            {description}
          </p>
        </div>
        <div className="lg:col-span-7">
          <FaqAccordion items={faqs} />
        </div>
      </div>
    </section>
  );
}
