import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api";
import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

const ROTATE_MS = 6000;
const SWIPE_THRESHOLD = 45;

export default function HeroSlider({ slides }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const { whatsappNumber, wholesaleWhatsappNumber } = useSettings();

  const goTo = useCallback((i) => setActive((i + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);

  // Auto-rotate every 5-7s; pauses on hover (desktop) or while a touch is in progress.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setActive((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  function onTouchStart(e) {
    touchX.current = e.touches[0].clientX;
    setPaused(true);
  }
  function onTouchEnd(e) {
    if (touchX.current == null) return;
    const delta = e.changedTouches[0].clientX - touchX.current;
    if (delta > SWIPE_THRESHOLD) prev();
    else if (delta < -SWIPE_THRESHOLD) next();
    touchX.current = null;
    setPaused(false);
  }

  const slide = slides[active];

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Fast Frosty Supplies highlights"
    >
      <div className="hero-slide-stack">
        {slides.map((s, i) => (
          <img
            key={s.id}
            src={imageUrl(s.image)}
            alt={s.alt}
            className={`hero-slide-img ${i === active ? "is-active" : ""}`}
            loading={i === 0 ? "eager" : "lazy"}
            fetchpriority={i === 0 ? "high" : "low"}
          />
        ))}
      </div>
      <div className="hero-overlay" />

      <div className="container hero-grid">
        <div className="hero-copy" key={slide.id}>
          <h1>{slide.headline}</h1>
          <p>{slide.text}</p>
          <div className="hero-actions">
            {slide.buttons.map((b) => {
              if (b.kind === "link") {
                return <Link key={b.label} to={b.to} className="btn">{b.label}</Link>;
              }
              const number = b.wholesale ? wholesaleWhatsappNumber : whatsappNumber;
              return (
                <a key={b.label} className="btn btn-whatsapp" href={whatsappLink(number, b.message)} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> {b.label}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <button className="hero-arrow hero-arrow-prev" onClick={prev} aria-label="Previous slide">‹</button>
      <button className="hero-arrow hero-arrow-next" onClick={next} aria-label="Next slide">›</button>

      <div className="hero-dots">
        {slides.map((s, i) => (
          <button
            key={s.id}
            className={`hero-dot ${i === active ? "is-active" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}: ${s.headline}`}
            aria-current={i === active}
          />
        ))}
      </div>
    </section>
  );
}
