import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/matches';

import type { Language, Translations } from '../lib/i18n';

interface HeroCarouselProps {
  lang?: Language;
  t?: Translations;
  onStartBetting: (targetMatchId: string) => void;
}

const HERO_IMAGE = `${import.meta.env.BASE_URL}src/assets/images/hero_cricketer_1798370209459.jpg`;

export function HeroCarousel({ lang = 'en', t, onStartBetting }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const rawSlide = HERO_SLIDES[activeIndex];
  const slide =
    lang === 'hi' && t && activeIndex === 0
      ? {
          ...rawSlide,
          headlinePrefix: t.heroTitle1,
          headlineAccent: t.heroAccent1,
          subtitle: t.heroSub1,
          cta: t.startBetting,
        }
      : lang === 'hi' && t
      ? {
          ...rawSlide,
          cta: t.viewMatches,
        }
      : rawSlide;

  return (
    <section
      aria-label="Featured promotions"
      className="relative overflow-hidden cb-hero-bg"
    >
      {/* Cricketer artwork blended seamlessly on the right */}
      <div className="pointer-events-none select-none absolute right-0 top-0 bottom-0 w-[52%] overflow-hidden">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Cricketer in white Test kit holding a bat"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[52%_12%] mix-blend-multiply opacity-95 scale-[1.06] origin-top"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-l from-[#d8e7fb] to-transparent" />
        )}
        <div
          className="absolute inset-y-0 left-0 w-16"
          style={{
            background:
              'linear-gradient(90deg, #edf3fb 0%, rgba(237, 243, 251, 0.72) 48%, rgba(237, 243, 251, 0) 100%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 px-3.5 pt-4 pb-3 flex flex-col justify-between min-h-[188px]">
        <div className="max-w-[60%]">
          <h1 className="font-display text-[25px] font-extrabold leading-[1.06] tracking-[-0.025em] text-[#0a1833]">
            {slide.headlinePrefix}{' '}
            <span className="text-[#0b57f5]">{slide.headlineAccent}</span>
          </h1>

          <p className="mt-1.5 text-[13.5px] font-medium leading-[1.28] text-[#112445] whitespace-pre-line">
            {slide.subtitle}
          </p>

          <button
            type="button"
            onClick={() => onStartBetting(slide.targetMatchId)}
            className="mt-3.5 inline-flex items-center gap-1.5 bg-[#0b57f5] hover:bg-[#0847cc] active:scale-[0.98] text-white font-display text-[13px] font-bold px-4 py-2 rounded-full shadow-[0_6px_16px_rgba(11,87,245,0.3)] transition cursor-pointer whitespace-nowrap"
          >
            {slide.cta}
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </button>
        </div>

        {/* 3 compact pagination dots */}
        <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'h-1.5 w-1.5 bg-[#0b57f5] scale-110'
                  : 'h-1.5 w-1.5 bg-[#8799b2]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
