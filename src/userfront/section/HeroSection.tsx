/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { VehicleDataService } from '../services/VehicleDataService.ts';
import type { HeroFeatureSlide, NavLinkItem } from '../types/index.ts';
import { GOOGLE_PLAY_URL } from '../config/storeLinks.ts';
import { createClipWords, createStackedClipLines } from '../ui/clip.tsx';
import { createBrandLogo } from '../ui/icons.tsx';
import { h } from '../ui/jsx.tsx';
import { createCarouselDots } from '../ui/sharedComponents.tsx';

export interface HeroSectionRefs {
  section: HTMLElement;
  parallaxLayer: HTMLElement;
  titleWords: HTMLElement[];
  taglineLines: HTMLElement[];
  sliderWrap: HTMLElement;
  slideCards: HTMLElement[];
  dots: HTMLButtonElement[];
  dotActiveClasses: readonly string[];
  dotIdleClasses: readonly string[];
  statusCard: HTMLElement;
  slideCount: number;
}

const BRAND_NAME = 'AUTO Mobile';
const PRIMARY_CTA_LABEL = 'Download Now';

const HEADER_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Diagnostics & Insights', href: '#diagnostics' },
  { label: 'Maintenance & History', href: '#maintenance' },
];

const HERO_TITLE = 'Know Your Car';
const HERO_TAGLINE_LINES: readonly [string, string] = [
  'Diagnose Smarter,',
  'Maintain Better.',
];

const HERO_BACKGROUND_IMAGE = '/assets/hero/hero-car.webp';
const HERO_BACKGROUND_ALT =
  'Modern car photographed in a deep-navy editorial setting';

const HERO_SLIDES: readonly HeroFeatureSlide[] = [
  {
    id: 'hero-obd-diagnostics',
    image: '/assets/2.webp',
    category: 'OBD-II Diagnostics',
    title: 'Read Trouble Codes',
    ctaLabel: 'Explore Features',
    ctaHref: '#diagnostics',
    alt: 'OBD-II diagnostic adapter connected to a vehicle',
  },
  {
    id: 'hero-live-monitoring',
    image: '/assets/3.webp',
    category: 'Live Monitoring',
    title: 'Understand Vehicle Data',
    ctaLabel: 'Learn More',
    ctaHref: '#vehicle-history',
    alt: 'Vehicle dashboard and diagnostic data display',
  },
  {
    id: 'hero-maintenance-planner',
    image: '/assets/5.webp',
    category: 'Maintenance Planner',
    title: 'Stay on Schedule',
    ctaLabel: 'How It Works',
    ctaHref: '#maintenance',
    alt: 'Mechanic inspecting a modern vehicle',
  },
];

export class HeroSection {
  readonly #vehicleData: VehicleDataService;

  constructor(vehicleData: VehicleDataService) {
    this.#vehicleData = vehicleData;
  }

  public render(): HeroSectionRefs {
    const demoStatus = this.#vehicleData.getDemoStatus();
    const title = createClipWords(HERO_TITLE);
    const tagline = createStackedClipLines(HERO_TAGLINE_LINES);
    const dots = createCarouselDots(
      HERO_SLIDES.length,
      'light',
      'Hero capability slides',
    );

    let parallaxLayerEl!: HTMLElement;
    let sliderWrapEl!: HTMLElement;
    let statusCardEl!: HTMLElement;
    const slideCards: HTMLElement[] = [];

    const section = (
      <section
        id="hero"
        aria-labelledby="hero-title"
        className="relative isolate flex flex-col overflow-hidden rounded-card-lg bg-brand-deep text-white h-[calc(100svh-1rem)] sm:h-[calc(100svh-1.5rem)] min-h-[36rem]"
      >
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div
            className="absolute inset-x-0 top-[-16%] h-[132%] w-full will-change-transform"
            ref={(el) => {
              parallaxLayerEl = el as HTMLElement;
            }}
          >
            <img
              className="h-full w-full object-cover"
              src={HERO_BACKGROUND_IMAGE}
              alt={HERO_BACKGROUND_ALT}
              loading="eager"
              fetchpriority="high"
              decoding="sync"
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(15,47,99,0.65),rgba(15,47,99,0.35),rgba(15,47,99,0.75))]" />
        </div>

        <header className="relative z-20 flex flex-row items-center px-6 pt-6 sm:px-10 sm:pt-8 text-xs text-white">
          <nav className="hidden lg:flex flex-1 items-center gap-8" aria-label="Primary">
            {HEADER_NAV_LINKS.map((item) => (
              <a
                href={item.href}
                className="text-white/90 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-1 items-center justify-start lg:justify-center">
            <a
              href="#hero"
              className="inline-flex items-center gap-2 text-base font-medium uppercase tracking-[0.2em] text-white whitespace-nowrap"
            >
              {createBrandLogo('size-10')}
              <span>{BRAND_NAME}</span>
            </a>
          </div>

          <div className="flex flex-1 items-center justify-end gap-4 lg:gap-5">
            <a
              href={GOOGLE_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-download-link=""
              className="hidden sm:inline-block uppercase tracking-wide text-white/95 hover:text-white hover:underline underline-offset-4 whitespace-nowrap"
            >
              {PRIMARY_CTA_LABEL}
            </a>
            
          </div>
        </header>

        <div className="relative z-10 px-6 sm:px-10 pt-10 sm:pt-12">
          <h1
            id="hero-title"
            className="text-[11.1vw] font-medium uppercase leading-[0.85] tracking-[-0.02em] whitespace-nowrap select-none"
          >
            {title.node}
          </h1>
        </div>

        <div className="relative z-10 mt-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 px-6 pb-8 sm:px-10 sm:pb-10">
          <p className="text-[2.4rem] font-medium uppercase leading-[0.95] tracking-[-0.02em] text-white/85">
            {tagline.node}
          </p>

          <div className="flex items-end gap-4">
            <div
              className="hidden md:flex w-[16rem] flex-col gap-3 will-change-transform"
              ref={(el) => {
                sliderWrapEl = el as HTMLElement;
              }}
            >
              <div className="relative h-21 overflow-hidden rounded-card border border-white/15 bg-white/10 shadow-[0_20px_50px_rgba(15,47,99,0.2)] backdrop-blur-md">
                {HERO_SLIDES.map((slide, index) => (
                  <div
                    data-hero-slide={String(index)}
                    className={`absolute inset-0 flex items-center gap-3 p-3 will-change-transform ${
                      index === 0
                        ? 'pointer-events-auto'
                        : 'pointer-events-none opacity-0'
                    }`}
                    ref={(el) => {
                      slideCards[index] = el as HTMLElement;
                    }}
                  >
                    <img
                      className="size-14 shrink-0 rounded-xl object-cover"
                      src={slide.image}
                      alt={slide.alt}
                      loading="eager"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.7rem] font-medium uppercase tracking-wide text-white truncate">
                        {slide.category}
                      </p>
                      <p className="text-[0.7rem] uppercase text-white/80 truncate">
                        {slide.title}
                      </p>
                      <a
                        href={slide.ctaHref}
                        className="mt-1 inline-block text-[0.65rem] text-white/90 underline underline-offset-2 hover:text-white"
                      >
                        {slide.ctaLabel}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              {dots.container}
            </div>

            <div
              className="flex w-full max-w-[20rem] sm:max-w-[15rem] items-stretch gap-3 rounded-card border border-white/15 bg-white/10 p-3 shadow-[0_20px_50px_rgba(15,47,99,0.2)] backdrop-blur-md will-change-transform"
              ref={(el) => {
                statusCardEl = el as HTMLElement;
              }}
            >
              <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <p className="text-[1.875rem] font-medium leading-none tracking-[-0.02em]">
                    {demoStatus.badge}
                  </p>
                  <span
                    title={demoStatus.disclaimer}
                    className="rounded-pill border border-white/25 bg-white/10 px-2 py-0.5 text-[0.6rem] font-medium uppercase tracking-wider text-white/90"
                  >
                    Demo
                  </span>
                </div>
                <div className="flex items-center -space-x-1.5" aria-hidden="true">
                  <span className="size-3 rounded-pill ring-1 ring-brand-deep/50 bg-brand-light" />
                  <span className="size-3 rounded-pill ring-1 ring-brand-deep/50 bg-[#c2e029]" />
                  <span className="size-3 rounded-pill ring-1 ring-brand-deep/50 bg-accent-teal" />
                  <span className="size-3 rounded-pill ring-1 ring-brand-deep/50 bg-[#ffffff]" />
                </div>
                <p className="text-[0.65rem] text-white/80 leading-snug">
                  {demoStatus.caption}
                </p>
              </div>
              <img
                className="w-16 shrink-0 aspect-3/4 rounded-xl object-cover"
                src={demoStatus.image}
                alt={demoStatus.alt}
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>
    ) as HTMLElement;

    return {
      section,
      parallaxLayer: parallaxLayerEl,
      titleWords: title.inners,
      taglineLines: tagline.inners,
      sliderWrap: sliderWrapEl,
      slideCards,
      dots: dots.buttons,
      dotActiveClasses: dots.activeClasses,
      dotIdleClasses: dots.idleClasses,
      statusCard: statusCardEl,
      slideCount: HERO_SLIDES.length,
    };
  }
}
