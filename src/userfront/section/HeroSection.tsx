/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { VehicleDataService } from '../services/VehicleDataService.ts';
import type { HeroFeatureSlide } from '../types/index.ts';
import heroBackgroundImage from '../../assets/img/Hero-car.jpg';
import { createClipWords, createStackedClipLines } from '../ui/clip.tsx';
import { createBrandLogo } from '../ui/icons.tsx';
import { h } from '../ui/jsx.tsx';
import { createLiquidGlass } from '../ui/LiquidGlass.tsx';
import { createCarouselDots } from '../ui/sharedComponents.tsx';

export interface HeroSectionRefs {
  section: HTMLElement;
  title: HTMLElement;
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
  backgroundMediaReady: Promise<void>;
  destroyBackgroundMedia: () => void;
}

const BRAND_NAME = 'AUTO Mobile';


export const HERO_TITLE = 'Know Your Car';
const HERO_TAGLINE_LINES: readonly [string, string] = [
  'Diagnose Smarter,',
  'Maintain Better.',
];

const HERO_BACKGROUND_IMAGE = heroBackgroundImage;
const HERO_BACKGROUND_VIDEO =
  'https://res.cloudinary.com/ppd2cqj8/video/upload/v1798031355/porsche_japan.mp4';
const HERO_BACKGROUND_MOBILE_VIDEO =
  'https://res.cloudinary.com/ppd2cqj8/video/upload/v1798103220/SnapTik_White_Porche_Skyfall_Live_Wallpaper_4k_Full_HD_c_1.mp4';

// Saklar pidio
const USE_HERO_BACKGROUND_VIDEO = true;
const HERO_BACKGROUND_VIDEO_START_SECONDS = 1;
const HERO_BACKGROUND_VIDEO_END_SECONDS = 10;

//Ved mobile
const HERO_BACKGROUND_MOBILE_VIDEO_START_SECONDS = 3;
const HERO_BACKGROUND_MOBILE_VIDEO_END_SECONDS = 14;
const HERO_BACKGROUND_MOBILE_QUERY = '(max-width: 767px)';
const HERO_VIDEO_START_TIMEOUT_MS = 10000;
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
    let titleEl!: HTMLElement;
    let sliderWrapEl!: HTMLElement;
    let backgroundVideoEl!: HTMLVideoElement;
    let fallbackBackgroundImageEl!: HTMLImageElement;
    let resolveBackgroundMediaReady!: () => void;
    let destroyBackgroundMedia = (): void => {};
    const backgroundMediaReady = new Promise<void>((resolve) => {
      resolveBackgroundMediaReady = resolve;
    });
    const slideCards: HTMLElement[] = [];

    if (!USE_HERO_BACKGROUND_VIDEO) resolveBackgroundMediaReady();

    const slideCardContent = (
      <div className="relative h-full w-full">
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
    ) as HTMLElement;
    const heroSlideCard = createLiquidGlass(slideCardContent, {
      radius: 24,
      tint: 'dark',
      className: 'relative h-21 w-full overflow-hidden',
    });
    heroSlideCard
      .querySelector('.relative.z-10')
      ?.classList.add('h-full');

    const statusCardContent = (
      <div className="flex items-stretch gap-3">
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-1">
            <p className="text-[1.875rem] font-medium leading-none tracking-[-0.02em]">
              {demoStatus.badge}
            </p>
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
    ) as HTMLElement;
    const heroStatusCard = createLiquidGlass(statusCardContent, {
      radius: 24,
      tint: 'none',
      className:
        'w-full max-w-[20rem] p-3 will-change-transform sm:max-w-[15rem]',
    });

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
            {USE_HERO_BACKGROUND_VIDEO ? (
              <div className="absolute inset-0">
                <img
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300"
                  src={HERO_BACKGROUND_IMAGE}
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  ref={(el) => {
                    fallbackBackgroundImageEl = el as HTMLImageElement;
                  }}
                />
                <video
                  className="absolute inset-0 h-full w-full origin-bottom object-cover opacity-0 transition-opacity duration-300"
                  aria-label={HERO_BACKGROUND_ALT}
                  muted
                  playsinline
                  preload="auto"
                  ref={(el) => {
                    backgroundVideoEl = el as HTMLVideoElement;
                    backgroundVideoEl.defaultMuted = true;
                    backgroundVideoEl.muted = true;
                    backgroundVideoEl.playsInline = true;

                    const mobileViewport = window.matchMedia(
                      HERO_BACKGROUND_MOBILE_QUERY,
                    );
                    let activeVideoConfig = mobileViewport.matches
                      ? {
                          src: HERO_BACKGROUND_MOBILE_VIDEO,
                          startSeconds:
                            HERO_BACKGROUND_MOBILE_VIDEO_START_SECONDS,
                          endSeconds: HERO_BACKGROUND_MOBILE_VIDEO_END_SECONDS,
                        }
                      : {
                          src: HERO_BACKGROUND_VIDEO,
                          startSeconds: HERO_BACKGROUND_VIDEO_START_SECONDS,
                          endSeconds: HERO_BACKGROUND_VIDEO_END_SECONDS,
                        };
                    let mediaReadyResolved = false;
                    let videoFailed = false;
                    let playbackRequested = false;
                    let startTimeoutId: number | null = null;

                    const resolveMediaReady = (): void => {
                      if (mediaReadyResolved) return;
                      mediaReadyResolved = true;
                      resolveBackgroundMediaReady();
                    };

                    const clearStartTimeout = (): void => {
                      if (startTimeoutId === null) return;
                      window.clearTimeout(startTimeoutId);
                      startTimeoutId = null;
                    };

                    const resetStartTimeout = (): void => {
                      clearStartTimeout();
                      startTimeoutId = window.setTimeout(
                        showImageFallback,
                        HERO_VIDEO_START_TIMEOUT_MS,
                      );
                    };

                    const revealFallbackImage = (): void => {
                      fallbackBackgroundImageEl.style.opacity = '1';
                      resolveMediaReady();
                    };

                    function showImageFallback(): void {
                      if (videoFailed) return;
                      videoFailed = true;
                      clearStartTimeout();
                      backgroundVideoEl.pause();
                      backgroundVideoEl.style.opacity = '0';

                      if (fallbackBackgroundImageEl.complete) {
                        revealFallbackImage();
                        return;
                      }

                      fallbackBackgroundImageEl.addEventListener(
                        'load',
                        revealFallbackImage,
                        { once: true },
                      );
                      fallbackBackgroundImageEl.addEventListener(
                        'error',
                        revealFallbackImage,
                        { once: true },
                      );
                    }

                    const handlePlaying = (): void => {
                      if (videoFailed) {
                        backgroundVideoEl.pause();
                        return;
                      }
                      clearStartTimeout();
                      fallbackBackgroundImageEl.style.opacity = '0';
                      backgroundVideoEl.style.opacity = '1';
                      resolveMediaReady();
                    };

                    const requestPlayback = (): void => {
                      if (playbackRequested || videoFailed) return;
                      playbackRequested = true;
                      void backgroundVideoEl.play().catch((error: unknown) => {
                        if (
                          error instanceof DOMException &&
                          error.name === 'AbortError'
                        ) {
                          playbackRequested = false;
                          return;
                        }
                        showImageFallback();
                      });
                    };

                    const handleLoadedMetadata = (): void => {
                      if (
                        Number.isFinite(backgroundVideoEl.duration) &&
                        backgroundVideoEl.duration > activeVideoConfig.startSeconds
                      ) {
                        backgroundVideoEl.currentTime =
                          activeVideoConfig.startSeconds;
                      }
                    };

                    const handleTimeUpdate = (): void => {
                      if (
                        backgroundVideoEl.currentTime >=
                        activeVideoConfig.endSeconds
                      ) {
                        backgroundVideoEl.currentTime =
                          activeVideoConfig.startSeconds;
                      }
                    };

                    const handleViewportChange = (): void => {
                      const nextVideoConfig = mobileViewport.matches
                        ? {
                            src: HERO_BACKGROUND_MOBILE_VIDEO,
                            startSeconds:
                              HERO_BACKGROUND_MOBILE_VIDEO_START_SECONDS,
                            endSeconds:
                              HERO_BACKGROUND_MOBILE_VIDEO_END_SECONDS,
                          }
                        : {
                            src: HERO_BACKGROUND_VIDEO,
                            startSeconds: HERO_BACKGROUND_VIDEO_START_SECONDS,
                            endSeconds: HERO_BACKGROUND_VIDEO_END_SECONDS,
                          };
                      if (nextVideoConfig.src === activeVideoConfig.src) return;

                      activeVideoConfig = nextVideoConfig;
                      playbackRequested = false;
                      backgroundVideoEl.pause();
                      backgroundVideoEl.style.opacity = '0';
                      resetStartTimeout();
                      backgroundVideoEl.src = activeVideoConfig.src;
                      backgroundVideoEl.load();
                    };

                    backgroundVideoEl.addEventListener(
                      'loadedmetadata',
                      handleLoadedMetadata,
                    );
                    backgroundVideoEl.addEventListener(
                      'canplay',
                      requestPlayback,
                    );
                    backgroundVideoEl.addEventListener(
                      'playing',
                      handlePlaying,
                    );
                    backgroundVideoEl.addEventListener(
                      'error',
                      showImageFallback,
                    );
                    backgroundVideoEl.addEventListener(
                      'timeupdate',
                      handleTimeUpdate,
                    );
                    mobileViewport.addEventListener(
                      'change',
                      handleViewportChange,
                    );

                    resetStartTimeout();
                    backgroundVideoEl.src = activeVideoConfig.src;
                    backgroundVideoEl.load();

                    destroyBackgroundMedia = (): void => {
                      clearStartTimeout();
                      mobileViewport.removeEventListener(
                        'change',
                        handleViewportChange,
                      );
                      backgroundVideoEl.pause();
                      backgroundVideoEl.removeEventListener(
                        'loadedmetadata',
                        handleLoadedMetadata,
                      );
                      backgroundVideoEl.removeEventListener(
                        'canplay',
                        requestPlayback,
                      );
                      backgroundVideoEl.removeEventListener(
                        'playing',
                        handlePlaying,
                      );
                      backgroundVideoEl.removeEventListener(
                        'error',
                        showImageFallback,
                      );
                      backgroundVideoEl.removeEventListener(
                        'timeupdate',
                        handleTimeUpdate,
                      );
                      fallbackBackgroundImageEl.removeEventListener(
                        'load',
                        revealFallbackImage,
                      );
                      fallbackBackgroundImageEl.removeEventListener(
                        'error',
                        revealFallbackImage,
                      );
                      resolveMediaReady();
                    };
                  }}
                />
              </div>
            ) : (
              <img
                className="h-full w-full object-cover"
                src={HERO_BACKGROUND_IMAGE}
                alt=""
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        <header className="relative z-20 flex items-center justify-center px-6 pt-6 text-xs text-white sm:px-10 sm:pt-8">
          <a
            href="#hero"
            data-hero-brand=""
            className="inline-flex items-center gap-2 text-base font-medium uppercase tracking-[0.2em] text-white whitespace-nowrap"
          >
            {createBrandLogo('size-10')}
            <span>{BRAND_NAME}</span>
          </a>
        </header>

        <div className="relative z-10 px-6 sm:px-10 pt-10 sm:pt-12">
          <h1
            id="hero-title"
            className="text-[9vw] min-[640px]:text-[8.6vw] md:text-[10.2vw] lg:text-[11.1vw] lg:text-center font-medium uppercase leading-[0.85] tracking-[-0.02em] whitespace-nowrap select-none"
            ref={(el) => {
              titleEl = el as HTMLElement;
            }}
          >
            {title.node}
          </h1>
        </div>

        <div className="relative z-10 mt-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 px-6 pb-8 sm:px-10 sm:pb-10">
          <p className="text-[clamp(1.25rem,7vw,38.4px)] font-medium uppercase leading-[0.95] tracking-[-0.02em] text-white/85 md:text-[clamp(1.25rem,4.1vw,2.4rem)]">
            {tagline.node}
          </p>

          <div className="flex items-end gap-4">
            <div
              className="hidden md:flex w-[16rem] flex-col gap-3 will-change-transform"
              ref={(el) => {
                sliderWrapEl = el as HTMLElement;
              }}
            >
              {heroSlideCard}
              {dots.container}
            </div>

            {heroStatusCard}
          </div>
        </div>
      </section>
    ) as HTMLElement;

    return {
      section,
      title: titleEl,
      parallaxLayer: parallaxLayerEl,
      titleWords: title.inners,
      taglineLines: tagline.inners,
      sliderWrap: sliderWrapEl,
      slideCards,
      dots: dots.buttons,
      dotActiveClasses: dots.activeClasses,
      dotIdleClasses: dots.idleClasses,
      statusCard: heroStatusCard,
      slideCount: HERO_SLIDES.length,
      backgroundMediaReady,
      destroyBackgroundMedia,
    };
  }
}
