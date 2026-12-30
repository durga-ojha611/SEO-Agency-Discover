import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Renders a standard responsive grid when items fit within `visibleCount`.
 * Automatically switches to a smooth horizontal carousel with left/right side
 * arrows whenever extra cards are added so users can browse every card.
 */
export function CardCarousel({
  items = [],
  visibleCount = 3,
  gridClassName = 'grid gap-7 lg:grid-cols-3',
  itemWidthClass = 'w-[86%] sm:w-[48%] lg:w-[calc((100%-3.5rem)/3)]',
  renderItem,
}) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const isOverflowing = items.length > visibleCount;

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (!isOverflowing) return;
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [isOverflowing, items.length, updateScrollButtons]);

  if (!isOverflowing) {
    return (
      <div className={gridClassName}>
        {items.map((item, idx) => renderItem(item, idx))}
      </div>
    );
  }

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* Side Arrow Controls (Desktop/Tablet) + Compact Mobile Controls */}
      <div className="mb-4 flex items-center justify-end gap-2 lg:mb-0">
        <button
          type="button"
          onClick={() => scrollByStep(-1)}
          disabled={!canPrev}
          aria-label="Previous cards"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9] disabled:cursor-not-allowed disabled:opacity-35 lg:absolute lg:-left-5 lg:top-1/2 lg:z-20 lg:h-11 lg:w-11 lg:-translate-y-1/2"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => scrollByStep(1)}
          disabled={!canNext}
          aria-label="Next cards"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9] disabled:cursor-not-allowed disabled:opacity-35 lg:absolute lg:-right-5 lg:top-1/2 lg:z-20 lg:h-11 lg:w-11 lg:-translate-y-1/2"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Horizontal Scrollable Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 pt-4 scroll-smooth"
      >
        {items.map((item, idx) => (
          <div
            key={item._id || item.slug || idx}
            className={`shrink-0 snap-start ${itemWidthClass}`}
          >
            {renderItem(item, idx)}
          </div>
        ))}
      </div>
    </div>
  );
}
