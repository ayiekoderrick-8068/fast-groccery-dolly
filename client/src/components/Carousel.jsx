import { useCallback, useEffect, useRef, useState } from "react";

// Horizontal scroller with prev/next arrows. Native touch/trackpad scrolling
// and scroll-snap are kept; arrows just scroll by ~one viewport of cards and
// are disabled at either end. Children should be `.carousel-item` elements.
export default function Carousel({ label, children }) {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver also fires once on observe, giving the initial measurement.
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", measure, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", measure); };
  }, [measure]);

  function scrollByPage(dir) {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.85, 200), behavior: reduce ? "auto" : "smooth" });
  }

  const scrollable = !(edges.start && edges.end);

  return (
    <div className="carousel" role="group" aria-roledescription="carousel" aria-label={label}>
      {scrollable && (
        <button type="button" className="carousel-arrow carousel-arrow-prev" onClick={() => scrollByPage(-1)} disabled={edges.start} aria-label={`Previous ${label}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>
      )}
      <div className="carousel-track" ref={ref}>{children}</div>
      {scrollable && (
        <button type="button" className="carousel-arrow carousel-arrow-next" onClick={() => scrollByPage(1)} disabled={edges.end} aria-label={`Next ${label}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      )}
    </div>
  );
}
