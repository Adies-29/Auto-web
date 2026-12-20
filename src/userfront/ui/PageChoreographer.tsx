import { CarouselController } from '../components/CarouselController.tsx';
import { DESIGN_CONSTANTS } from '../config/designConstants.ts';
import type { AnimationController } from '../core/AnimationController.ts';
import type { ScrollController } from '../core/ScrollController.ts';
import type { LandingSectionsRefs } from '../index.tsx';
import type { Destroyable } from '../types/index.ts';
import type { OverlayRefs } from './OverlayRenderer.tsx';

const CLIP_REVEAL_FALLBACK_MS = 5000;

/**
 * Connects rendered sections (from src/section/) and overlays to
 * AnimationController, ScrollController (Lenis + Parallax), and
 * CarouselController instances using the exact timing and spring specs.
 */
export class PageChoreographer implements Destroyable {
  readonly #animation: AnimationController;
  readonly #scroll: ScrollController;
  readonly #sections: LandingSectionsRefs;
  readonly #overlays: OverlayRefs;
  readonly #carousels: CarouselController[] = [];
  readonly #observers: IntersectionObserver[] = [];
  readonly #clipRevealFallbackTimers: Set<number> = new Set();

  constructor(options: {
    animation: AnimationController;
    scroll: ScrollController;
    sections: LandingSectionsRefs;
    overlays: OverlayRefs;
  }) {
    this.#animation = options.animation;
    this.#scroll = options.scroll;
    this.#sections = options.sections;
    this.#overlays = options.overlays;
  }

  public init(): void {
    this.#prepareHeroGatedState();
    this.#bindParallax();
    this.#bindSectionReveals();
    this.#bindCarousels();
    this.#bindHoverSprings();
  }

  /**
   * Invoked once the Intro Loader finishes its minimum visibility countdown.
   */
  public playHeroEntrance(): void {
    const { hero } = this.#sections;

    this.#animation.runClipReveal(hero.taglineLines, {
      baseDelayMs: 350,
      staggerMs: 110,
      durationMs: 900,
      easing: 'easeOutExpo',
    });

    this.#animation.triggerReveal({
      element: hero.sliderWrap,
      from: { opacity: 0, y: 28 },
      to: { opacity: 1, y: 0 },
      spring: { tension: 200, friction: 26 },
      delayMs: 650,
    });

    this.#animation.triggerReveal({
      element: hero.statusCard,
      from: { opacity: 0, y: 28 },
      to: { opacity: 1, y: 0 },
      spring: { tension: 200, friction: 26 },
      delayMs: 780,
    });

    const heroCarousel = this.#carousels.find((c) => c.id === 'hero-capabilities');
    heroCarousel?.startAutoplay();
  }

  public finishHeroTitleEntrance(): void {
    this.#animation.revealClipImmediately(this.#sections.hero.titleWords);
  }

  public destroy(): void {
    for (const carousel of this.#carousels) {
      carousel.destroy();
    }
    this.#carousels.length = 0;

    for (const observer of this.#observers) {
      observer.disconnect();
    }
    this.#observers.length = 0;

    for (const timerId of this.#clipRevealFallbackTimers) {
      window.clearTimeout(timerId);
    }
    this.#clipRevealFallbackTimers.clear();
  }

  #prepareHeroGatedState(): void {
    const { hero } = this.#sections;

    this.#animation.prepareClipReveal(hero.titleWords, 115);
    this.#animation.prepareClipReveal(hero.taglineLines, 115);
    if (!this.#animation.prefersReducedMotion) {
      this.#animation.animator.applyImmediate(hero.sliderWrap, {
        opacity: 0,
        y: 28,
      });
      this.#animation.animator.applyImmediate(hero.statusCard, {
        opacity: 0,
        y: 28,
      });
    }
  }

  #bindParallax(): void {
    const { hero, trust } = this.#sections;

    // Hero background image parallax: 0% -> 12%
    this.#scroll.addParallax({
      element: hero.parallaxLayer,
      trigger: hero.section,
      axis: 'y',
      from: 0,
      to: 12,
      unit: '%',
    });

    // Opposing horizontal parallax on the 4 Trust ghost words
    const ghostParallaxRanges: ReadonlyArray<readonly [number, number]> = [
      [-3, 3],
      [3, -3],
      [-2, 4],
      [4, -3],
    ];

    const slots = trust.section.querySelectorAll<HTMLElement>(
      '[data-ghost-parallax]',
    );
    slots.forEach((slot, index) => {
      const range = ghostParallaxRanges[index];
      if (!range) return;
      this.#scroll.addParallax({
        element: slot,
        trigger: trust.section,
        axis: 'x',
        from: range[0],
        to: range[1],
        unit: '%',
      });
    });
  }

  #observeClipReveal(
    anchor: HTMLElement,
    targets: readonly HTMLElement[],
    options: Parameters<AnimationController['runClipReveal']>[1],
  ): void {
    if (
      this.#animation.prefersReducedMotion ||
      typeof IntersectionObserver === 'undefined'
    ) {
      this.#animation.prepareClipReveal(targets, 0);
      return;
    }

    this.#animation.prepareClipReveal(targets, options?.initialYPercent ?? 115);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          window.clearTimeout(timerId);
          this.#clipRevealFallbackTimers.delete(timerId);
          this.#animation.runClipReveal(targets, options);
          observer.disconnect();
          break;
        }
      },
      { threshold: 0.15 },
    );

    const timerId = window.setTimeout(() => {
      this.#clipRevealFallbackTimers.delete(timerId);
      observer.disconnect();
      this.#animation.revealClipImmediately(targets);
    }, CLIP_REVEAL_FALLBACK_MS);
    this.#clipRevealFallbackTimers.add(timerId);

    const trigger = targets.includes(anchor)
      ? (anchor.parentElement ?? anchor)
      : anchor;
    observer.observe(trigger);
    this.#observers.push(observer);
  }

  #bindSectionReveals(): void {
    const { trust, features, vehicleCare, capabilities, testimonials, footer } =
      this.#sections;

    // Trust section
    this.#animation.registerInViewReveal({
      element: trust.badge,
      from: { opacity: 0, scale: 0.9 },
      to: { opacity: 1, scale: 1 },
      spring: { tension: 220, friction: 22 },
    });
    this.#animation.registerInViewReveal({
      element: trust.valueCard,
      from: { opacity: 0, y: 24 },
      to: { opacity: 1, y: 0 },
      spring: { tension: 200, friction: 26 },
      delayMs: 120,
    });
    this.#observeClipReveal(trust.section, trust.ghostWords, {
      durationMs: 700,
      staggerMs: 70,
      easing: 'easeOutExpo',
    });
    this.#animation.registerInViewReveal({
      element: trust.cardWrap,
      from: { opacity: 0, y: 60, scale: 0.92 },
      to: { opacity: 1, y: 0, scale: 1 },
      spring: { tension: 170, friction: 26 },
    });

    // Features section
    if (features.titleLines[0]) {
      this.#observeClipReveal(features.titleLines[0], features.titleLines, {
        staggerMs: 120,
        durationMs: 950,
        easing: 'easeOutExpo',
      });
    }
    features.rows.forEach((row, index) => {
      this.#animation.registerInViewReveal({
        element: row.inner,
        from: { opacity: 0, y: 26 },
        to: { opacity: 1, y: 0 },
        spring: { tension: 190, friction: 26 },
        delayMs: index * 90,
      });
    });

    // Vehicle Care section
    this.#animation.registerInViewReveal({
      element: vehicleCare.introImg,
      from: { opacity: 0, scale: 0.85 },
      to: { opacity: 1, scale: 1 },
      spring: { tension: 240, friction: 20 },
    });
    if (vehicleCare.titleLines[0]) {
      this.#observeClipReveal(
        vehicleCare.titleLines[0],
        vehicleCare.titleLines,
        { staggerMs: 120, durationMs: 950, easing: 'easeOutExpo' },
      );
    }
    if (vehicleCare.bodyWords[0]) {
      this.#observeClipReveal(vehicleCare.bodyWords[0], vehicleCare.bodyWords, {
        baseDelayMs: 250,
        staggerMs: 28,
        durationMs: 700,
        easing: 'easeOutQuart',
        initialYPercent: 75,
      });
    }
    vehicleCare.cards.forEach((card, index) => {
      this.#animation.registerInViewReveal({
        element: card.figure,
        from: { opacity: 0, y: 48 },
        to: { opacity: 1, y: 0 },
        spring: { tension: 180, friction: 26 },
        delayMs: index * 140,
      });
    });

    // Data / Capabilities band
    if (capabilities.titleLines[0]) {
      this.#observeClipReveal(
        capabilities.titleLines[0],
        capabilities.titleLines,
        { staggerMs: 120, durationMs: 950, easing: 'easeOutExpo' },
      );
    }
    capabilities.cells.forEach((cell, index) => {
      this.#animation.registerInViewReveal({
        element: cell,
        from: { opacity: 0, y: 30 },
        to: { opacity: 1, y: 0 },
        spring: { tension: 180, friction: 24 },
        delayMs: index * 110,
      });
    });

    // Testimonials
    if (testimonials.titleLines[0]) {
      this.#observeClipReveal(
        testimonials.titleLines[0],
        testimonials.titleLines,
        { staggerMs: 120, durationMs: 950, easing: 'easeOutExpo' },
      );
    }
    testimonials.cards.forEach((item, index) => {
      this.#animation.registerInViewReveal({
        element: item.revealWrap,
        from: { opacity: 0, y: 40 },
        to: { opacity: 1, y: 0 },
        spring: { tension: 180, friction: 26 },
        delayMs: index * 120,
      });
    });

    // Footer CTA
    if (footer.ctaLines[0]) {
      this.#observeClipReveal(footer.ctaLines[0], footer.ctaLines, {
        staggerMs: 120,
        durationMs: 950,
        easing: 'easeOutExpo',
      });
    }
    this.#animation.registerInViewReveal({
      element: footer.ctaWrap,
      from: { opacity: 0, y: 20 },
      to: { opacity: 1, y: 0 },
      spring: { tension: 200, friction: 24 },
      delayMs: 150,
    });
  }

  #bindCarousels(): void {
    const { hero, trust } = this.#sections;

    // 1. Hero feature carousel (autoplay gated until loader exits)
    const heroCarousel = new CarouselController({
      id: 'hero-capabilities',
      totalSlides: hero.slideCount,
      autoplayMs: this.#animation.prefersReducedMotion
        ? undefined
        : DESIGN_CONSTANTS.heroCarouselAutoplayMs,
      startPaused: true,
      dotButtons: hero.dots,
      activeDotClasses: hero.dotActiveClasses,
      idleDotClasses: hero.dotIdleClasses,
      onChange: ({ activeIndex, previousIndex }) => {
        const outgoing = hero.slideCards[previousIndex];
        const incoming = hero.slideCards[activeIndex];

        if (outgoing) {
          outgoing.classList.remove('pointer-events-auto');
          outgoing.classList.add('pointer-events-none');
          this.#animation.animator.animate(
            outgoing,
            { opacity: 0, y: 16, scale: 0.96 },
            { tension: 210, friction: 24 },
          );
        }

        if (incoming) {
          incoming.classList.remove('pointer-events-none');
          incoming.classList.add('pointer-events-auto');
          this.#animation.animator.animate(
            incoming,
            { opacity: 1, y: 0, scale: 1 },
            { tension: 210, friction: 24 },
            { from: { opacity: 0, y: 16, scale: 0.96 } },
          );
        }
      },
    });
    this.#carousels.push(heroCarousel);

    // 2. Trust / capability carousel (manual, replays ghost-word reveal)
    const trustCarousel = new CarouselController({
      id: 'trust-capabilities',
      totalSlides: trust.slides.length,
      prevButton: trust.prevBtn,
      nextButton: trust.nextBtn,
      dotButtons: trust.dots,
      activeDotClasses: trust.dotActiveClasses,
      idleDotClasses: trust.dotIdleClasses,
      onChange: ({ activeIndex }) => {
        const slide = trust.slides[activeIndex];
        if (!slide) return;

        slide.ghostWords.forEach((word, index) => {
          const target = trust.ghostWords[index];
          if (target) {
            target.textContent = word;
          }
        });
        this.#animation.runClipReveal(trust.ghostWords, {
          durationMs: 700,
          staggerMs: 65,
          easing: 'easeOutExpo',
        });

        this.#animation.animator.applyImmediate(trust.photo, {
          opacity: 0,
        });
        trust.photo.src = slide.image;
        trust.photo.alt = slide.alt;
        trust.captionTitle.textContent = slide.caption;
        trust.captionDesc.textContent = slide.descriptor;
        this.#animation.animator.animate(
          trust.photo,
          { opacity: 1 },
          { tension: 260, friction: 26 },
        );
      },
    });
    this.#carousels.push(trustCarousel);
  }

  #bindHoverSprings(): void {
    const { features, vehicleCare, testimonials, trust, footer } =
      this.#sections;

    for (const row of features.rows) {
      this.#animation.animator.applyImmediate(row.arrow, {
        x: 0,
        opacity: 0.55,
      });
      this.#animation.registerHoverSpring({
        trigger: row.link,
        target: row.arrow,
        from: { x: 0, opacity: 0.55 },
        to: { x: 8, opacity: 1 },
        spring: { tension: 300, friction: 20 },
      });
    }

    for (const card of vehicleCare.cards) {
      this.#animation.registerHoverSpring({
        trigger: card.figure,
        target: card.image,
        from: { scale: 1 },
        to: { scale: 1.03 },
        spring: { tension: 300, friction: 22 },
      });
    }

    this.#animation.registerHoverSpring({
      trigger: trust.cardWrap,
      target: trust.cardHover,
      from: { y: 0 },
      to: { y: -8 },
      spring: { tension: 300, friction: 22 },
    });

    for (const item of testimonials.cards) {
      this.#animation.registerHoverSpring({
        trigger: item.card,
        target: item.card,
        from: { y: 0 },
        to: { y: -8 },
        spring: { tension: 300, friction: 22 },
      });
    }

    this.#animation.registerHoverSpring({
      trigger: trust.prevBtn,
      target: trust.prevArrow,
      from: { scale: 1 },
      to: { scale: 1.15 },
      spring: { tension: 320, friction: 18 },
    });
    this.#animation.registerHoverSpring({
      trigger: trust.nextBtn,
      target: trust.nextArrow,
      from: { scale: 1 },
      to: { scale: 1.15 },
      spring: { tension: 320, friction: 18 },
    });

    const footerCtaLink = footer.ctaWrap.querySelector('a');
    if (footerCtaLink) {
      this.#animation.registerHoverSpring({
        trigger: footerCtaLink,
        target: footer.ctaArrow,
        from: { x: 0 },
        to: { x: 5 },
        spring: { tension: 320, friction: 20 },
      });
    }

    const menuCloseBtn =
      this.#overlays.menuRoot.querySelector<HTMLElement>('[data-menu-close]');
    if (menuCloseBtn) {
      this.#animation.registerHoverSpring({
        trigger: menuCloseBtn,
        target: this.#overlays.menuCloseIcon,
        from: { rotate: 0 },
        to: { rotate: 90 },
        spring: { tension: 300, friction: 18 },
      });
    }

  }
}
