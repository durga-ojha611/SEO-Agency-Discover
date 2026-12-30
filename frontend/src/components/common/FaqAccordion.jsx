import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

export function FaqAccordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!items.length) return null;

  return (
    <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item._id || idx}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="group flex w-full items-center justify-between gap-6 py-6 text-left font-bold text-[#062450] transition hover:text-[#0086D9]"
            >
              <span className="text-base sm:text-lg">{item.question}</span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isOpen
                    ? 'border-[#0086D9] bg-[#0086D9] text-white'
                    : 'border-[#CBD5E1] text-[#062450] group-hover:border-[#0086D9] group-hover:text-[#0086D9]'
                }`}
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            <div
              className={`grid transition-all duration-200 ease-in-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-6 pr-12 text-[15px] leading-relaxed text-[#475569]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
