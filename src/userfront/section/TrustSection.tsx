/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { CapabilitySlide } from '../types/index.ts';
import { h } from '../ui/jsx.tsx';
import {
  createCarouselArrowButton,
  createCarouselDots,
} from '../ui/sharedComponents.tsx';

export interface TrustSectionRefs {
  section: HTMLElement;
  badge: HTMLElement;
  valueCard: HTMLElement;
  ghostWords: HTMLElement[];
  cardWrap: HTMLElement;
  cardHover: HTMLElement;
  photo: HTMLImageElement;
  captionTitle: HTMLElement;
  captionDesc: HTMLElement;
  prevBtn: HTMLButtonElement;
  prevArrow: HTMLElement;
  nextBtn: HTMLButtonElement;
  nextArrow: HTMLElement;
  dots: HTMLButtonElement[];
  dotActiveClasses: readonly string[];
  dotIdleClasses: readonly string[];
  slides: readonly CapabilitySlide[];
}

const TRUST_SLIDES: readonly CapabilitySlide[] = [
  {
    id: 'trust-obd-insights',
    ghostWords: ['Know', 'Car', 'Your', 'Better'],
    image: '/assets/5.webp',
    caption: 'OBD-II Insights',
    descriptor: 'Diagnostic information made easier to understand',
    alt: 'Automotive diagnostic scan being performed on a vehicle',
  },
  {
    id: 'trust-maintenance-tracking',
    ghostWords: ['Catch', 'Issues', 'Track', 'Progress'],
    image: '/assets/4.webp',
    caption: 'Maintenance Tracking',
    descriptor: 'A clearer record of the work your car needs',
    alt: 'Technician performing a vehicle maintenance inspection',
  },
  {
    id: 'trust-vehicle-overview',
    ghostWords: ['Every', 'Under', 'Service', 'Control'],
    image: '/assets/1.webp',
    caption: 'Vehicle Overview',
    descriptor: 'Important vehicle information in one place',
    alt: 'Modern car interior and instrument cluster',
  },
  {
    id: 'trust-ai-assistant',
    ghostWords: ['Ask', 'Car', 'Your', 'Anything'],
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZq5r9cu0YuS3wLn7An7Ju55tDuEe6xJHZACkxD7lQcw&s=10', 
    caption: 'AI Assistant',
    descriptor: 'Ask questions about warnings, codes, and maintenance in plain language',
    alt: 'AUTO Mobile AI chatbot answering a vehicle question',
  },
];

const SWIPE_THRESHOLD_PX = 50;



const SWIPE_COOLDOWN_MS = 450; 

function attachSwipe(
  el: HTMLElement,
  onPrev: () => void,
  onNext: () => void,
): void {
  let activeId: number | null = null;
  let startX = 0;
  let startY = 0;
  let lastTrigger = 0;

  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activeId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', (e) => {
    if (activeId !== e.pointerId) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.5) return;

    // Titik awal dipindah ke posisi sekarang, jadi drag yang sama
    // bisa memindah slide lagi setelah bergeser 50px berikutnya.
    startX = e.clientX;
    startY = e.clientY;

    const now = performance.now();
    if (now - lastTrigger < SWIPE_COOLDOWN_MS) return; // tunggu animasi selesai
    lastTrigger = now;

    if (dx < 0) onNext();
    else onPrev();
  });

  const end = (e: PointerEvent) => {
    if (activeId !== e.pointerId) return;
    activeId = null;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

const WHEEL_THRESHOLD = 60;
const WHEEL_COOLDOWN_MS = 450; // sesuaikan dengan durasi animasi carousel
const WHEEL_IDLE_MS = 120; // tanpa event selama ini = gesture/momentum selesai
const WHEEL_REPUSH_RATIO = 1.25; // deltaX harus naik sebanyak ini untuk dianggap dorongan baru

function attachWheelSwipe(
  el: HTMLElement,
  onPrev: () => void,
  onNext: () => void,
): void {
  let accumulated = 0;
  let lastTrigger = 0;
  let lastEventTime = 0;
  let lastAbs = 0;
  let blocked = false; // true setelah slide pindah, sampai momentum habis

  el.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();

      const now = performance.now();
      const abs = Math.abs(e.deltaX);
      const gap = now - lastEventTime;
      lastEventTime = now;

      // Event berhenti sejenak: gesture baru
      if (gap > WHEEL_IDLE_MS) {
        blocked = false;
        accumulated = 0;
        lastAbs = 0;
      }

      // Dorongan baru di tengah momentum: deltaX naik lagi
      const repushed = abs > lastAbs * WHEEL_REPUSH_RATIO + 2;
      lastAbs = abs;

      if (blocked) {
        if (repushed && now - lastTrigger >= WHEEL_COOLDOWN_MS) {
          blocked = false;
          accumulated = 0;
        } else {
          return; // momentum yang menurun diabaikan
        }
      }

      if (now - lastTrigger < WHEEL_COOLDOWN_MS) return;

      accumulated += e.deltaX;
      if (Math.abs(accumulated) < WHEEL_THRESHOLD) return;

      lastTrigger = now;
      blocked = true;
      if (accumulated > 0) onNext();
      else onPrev();
      accumulated = 0;
    },
    { passive: false },
  );
}

export class TrustSection {
  public render(): TrustSectionRefs {
    const firstSlide = TRUST_SLIDES[0];
    const prev = createCarouselArrowButton(
      'prev',
      'outline',
      'Previous capability slide',
    );
    const next = createCarouselArrowButton(
      'next',
      'solid',
      'Next capability slide',
    );
    const dots = createCarouselDots(
      TRUST_SLIDES.length,
      'dark',
      'Capability overview slides',
    );

    let section!: HTMLElement;
    let badge!: HTMLElement;
    let valueCard!: HTMLElement;
    let cardWrap!: HTMLElement;
    let cardHover!: HTMLElement;
    let photo!: HTMLImageElement;
    let captionTitle!: HTMLElement;
    let captionDesc!: HTMLElement;
    let stage!: HTMLElement;
    const ghostWords: HTMLElement[] = [];

    const renderWordRow = (pair: readonly [string, string], rowOffset: number) => (
      <span className="flex justify-between gap-4">
        {pair.map((word, colIndex) => {
          const globalIndex = rowOffset + colIndex;
          const colorClass = globalIndex === 2 ? 'text-ink' : 'text-ghost';
          return (
            <span
              data-ghost-parallax={String(globalIndex)}
              className="inline-block will-change-transform"
            >
              <span className="clip-word">
                <span
                  className={`clip-inner ${colorClass}`}
                  ref={(el) => {
                    ghostWords.push(el as HTMLElement);
                  }}
                >
                  {word}
                </span>
              </span>
            </span>
          );
        })}
      </span>
    );

    section = (
      <section
        id="trust"
        aria-labelledby="trust-title"
        className="relative isolate overflow-hidden bg-background px-6 py-16 sm:px-10 sm:py-20"
        ref={(el) => {
          section = el as HTMLElement;
        }}
      >
        {/* Top info row */}
        <div className="relative z-20 grid grid-cols-1 gap-8 pt-4 md:grid-cols-[1fr_minmax(0,30rem)] md:items-start md:gap-16">
          <div
            className="flex items-center gap-3 will-change-transform"
            ref={(el) => {
              badge = el as HTMLElement;
            }}
          >
            <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.22em] text-ink">
              OBD-II
            </span>
            <span className="h-px w-8 bg-hairline" aria-hidden="true" />
            <span className="text-xs text-ink-soft">Vehicle data, clearly presented</span>
          </div>

          <div
            className="will-change-transform"
            ref={(el) => {
              valueCard = el as HTMLElement;
            }}
          >
            <h3 className="text-2xl font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-3xl">
              Understand what your car is telling you
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              The AUTO Mobile app brings OBD-II diagnostic information and vehicle data
              into one clear mobile experience, lets you ask the built-in AI assistant
              about what you see, and helps you keep maintenance details organized.
            </p>
          </div>
        </div>

        {/* Ghost heading + centered tilted image card */}
        <div
          className="relative mt-12 flex touch-pan-y select-none overscroll-x-contain flex-col items-center justify-center sm:min-h-104"
          ref={(el) => {
            stage = el as HTMLElement;
          }}
        >
          <h2
            id="trust-title"
            className="pointer-events-none select-none z-0 mx-auto w-full max-w-[88rem] text-[8.2vw] font-medium uppercase leading-[1.02] tracking-[-0.02em]"
          >
            {renderWordRow([firstSlide.ghostWords[0], firstSlide.ghostWords[1]], 0)}
            {renderWordRow([firstSlide.ghostWords[2], firstSlide.ghostWords[3]], 2)}
          </h2>

          <div
            className="relative z-10 mx-auto my-6 w-[13rem] sm:my-0 sm:w-[16rem] sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 will-change-transform"
            ref={(el) => {
              cardWrap = el as HTMLElement;
            }}
          >
              <div
                className="will-change-transform"
                ref={(el) => {
                  cardHover = el as HTMLElement;
                }}
              >
                <figure className="relative aspect-3/4 rotate-6 overflow-hidden rounded-card bg-brand shadow-[0_24px_60px_rgba(15,47,99,0.22)]">
                  <img
                    src={firstSlide.image}
                    alt={firstSlide.alt}
                    loading="lazy"
                    draggable="false"
                    className="h-full w-full select-none object-cover will-change-[opacity]"
                    ref={(el) => {
                      photo = el as HTMLImageElement;
                    }}
                  />
                  <figcaption className="absolute inset-x-3 bottom-3 rounded-xl  px-3 py-2 text-white backdrop-blur-md">
                    <p
                      className="text-xs font-medium"
                      ref={(el) => {
                        captionTitle = el as HTMLElement;
                      }}
                    >
                      {firstSlide.caption}
                    </p>
                    <p
                      className="mt-0.5 text-[0.65rem] text-white/85 leading-snug"
                      ref={(el) => {
                        captionDesc = el as HTMLElement;
                      }}
                    >
                      {firstSlide.descriptor}
                    </p>
                  </figcaption>
                </figure>
              </div>
          </div>
        </div>

        {/* Carousel controls */}
        <div className="relative z-20 mt-12 sm:mt-24 flex items-center justify-between">
          {prev.button}
          {dots.container}
          {next.button}
        </div>
      </section>
    ) as HTMLElement;

    attachSwipe(
      stage,
      () => prev.button.click(),
      () => next.button.click(),
    );
    attachWheelSwipe(
      stage,
      () => prev.button.click(),
      () => next.button.click(),
    );

    return {
      section,
      badge,
      valueCard,
      ghostWords,
      cardWrap,
      cardHover,
      photo,
      captionTitle,
      captionDesc,
      prevBtn: prev.button,
      prevArrow: prev.arrow,
      nextBtn: next.button,
      nextArrow: next.arrow,
      dots: dots.buttons,
      dotActiveClasses: dots.activeClasses,
      dotIdleClasses: dots.idleClasses,
      slides: TRUST_SLIDES,
    };
  }
}
