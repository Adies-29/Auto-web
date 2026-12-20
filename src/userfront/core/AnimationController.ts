import { DESIGN_CONSTANTS } from '../config/designConstants.ts';
import type {
  ClipRevealOptions,
  Destroyable,
  EasingName,
  HoverSpringConfig,
  InViewRevealConfig,
} from '../types/index.ts';
import { SpringAnimator } from './SpringAnimator.ts';

interface ObservedRevealEntry {
  config: InViewRevealConfig;
  hasRevealed: boolean;
  timerId: number | null;
}

/**
 * Coordinates spring-based motion, clip-mask word/line reveals,
 * IntersectionObserver in-view reveals, and desktop-only hover springs.
 */
export class AnimationController implements Destroyable {
  readonly #animator: SpringAnimator;
  readonly #prefersReducedMotion: boolean;
  readonly #observedEntries: Map<Element, ObservedRevealEntry> = new Map();
  readonly #cleanupCallbacks: Array<() => void> = [];
  readonly #observer: IntersectionObserver | null;

  constructor() {
    this.#prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    this.#animator = new SpringAnimator(this.#prefersReducedMotion);

    if (typeof IntersectionObserver !== 'undefined') {
      this.#observer = new IntersectionObserver(
        (entries) => this.#handleIntersection(entries),
        { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
      );
    } else {
      this.#observer = null;
    }
  }

  public get animator(): SpringAnimator {
    return this.#animator;
  }

  public get prefersReducedMotion(): boolean {
    return this.#prefersReducedMotion;
  }

  public canHover(): boolean {
    return (
      !this.#prefersReducedMotion &&
      window.innerWidth > DESIGN_CONSTANTS.hoverDisableBreakpointPx
    );
  }

  public registerInViewReveal(config: InViewRevealConfig): void {
    if (this.#prefersReducedMotion || !this.#observer) {
      this.#animator.applyImmediate(config.element, config.to);
      return;
    }

    this.#animator.applyImmediate(config.element, config.from);
    this.#observedEntries.set(config.element, {
      config,
      hasRevealed: false,
      timerId: null,
    });
    this.#observer.observe(config.element);
  }

  public triggerReveal(config: InViewRevealConfig): void {
    const delayMs = this.#prefersReducedMotion ? 0 : (config.delayMs ?? 0);
    if (delayMs > 0) {
      const timer = window.setTimeout(() => {
        this.#animator.animate(config.element, config.to, config.spring, {
          from: config.from,
        });
      }, delayMs);
      this.#cleanupCallbacks.push(() => window.clearTimeout(timer));
      return;
    }

    this.#animator.animate(config.element, config.to, config.spring, {
      from: config.from,
    });
  }

  public prepareClipReveal(
    items: readonly HTMLElement[],
    initialYPercent: number = 115,
  ): void {
    for (const item of items) {
      item.style.transition = 'none';
      item.style.transform = this.#prefersReducedMotion
        ? 'translate3d(0, 0%, 0)'
        : `translate3d(0, ${initialYPercent}%, 0)`;
      item.style.opacity = this.#prefersReducedMotion ? '1' : '0';
    }
  }

  public revealClipImmediately(items: readonly HTMLElement[]): void {
    for (const item of items) {
      item.style.transition = 'none';
      item.style.transform = 'none';
      item.style.opacity = '1';
    }
  }

  public runClipReveal(
    items: readonly HTMLElement[],
    options: ClipRevealOptions = {},
  ): void {
    if (items.length === 0) return;

    if (this.#prefersReducedMotion) {
      this.prepareClipReveal(items, 0);
      return;
    }

    const baseDelayMs = options.baseDelayMs ?? 0;
    const staggerMs = options.staggerMs ?? 120;
    const durationMs = options.durationMs ?? 950;
    const easing: EasingName = options.easing ?? 'easeOutExpo';
    const initialY = options.initialYPercent ?? 115;
    const easingCurve = DESIGN_CONSTANTS.easings[easing];

    // Reset synchronously first so carousel re-reveals replay reliably.
    this.prepareClipReveal(items, initialY);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        items.forEach((item, index) => {
          const delay = baseDelayMs + index * staggerMs;
          item.style.transition = `transform ${durationMs}ms ${easingCurve} ${delay}ms, opacity ${Math.round(
            durationMs * 0.65,
          )}ms ${easingCurve} ${delay}ms`;
          item.style.transform = 'translate3d(0, 0%, 0)';
          item.style.opacity = '1';
        });
      });
    });
  }

  public registerHoverSpring(config: HoverSpringConfig): void {
    const onEnter = () => {
      if (!this.canHover()) return;
      this.#animator.animate(config.target, config.to, config.spring);
    };

    const onLeave = () => {
      if (!this.canHover()) return;
      this.#animator.animate(config.target, config.from, config.spring);
    };

    config.trigger.addEventListener('pointerenter', onEnter);
    config.trigger.addEventListener('pointerleave', onLeave);

    this.#cleanupCallbacks.push(() => {
      config.trigger.removeEventListener('pointerenter', onEnter);
      config.trigger.removeEventListener('pointerleave', onLeave);
    });
  }

  public destroy(): void {
    for (const entry of this.#observedEntries.values()) {
      if (entry.timerId !== null) {
        window.clearTimeout(entry.timerId);
      }
    }
    this.#observedEntries.clear();
    this.#observer?.disconnect();

    for (const cleanup of this.#cleanupCallbacks) {
      cleanup();
    }
    this.#cleanupCallbacks.length = 0;

    this.#animator.destroy();
  }

  #handleIntersection(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const record = this.#observedEntries.get(entry.target);
      if (!record || !entry.isIntersecting) continue;

      const once = record.config.once ?? true;
      if (once && record.hasRevealed) continue;

      record.hasRevealed = true;
      const delay = record.config.delayMs ?? 0;

      if (delay > 0) {
        record.timerId = window.setTimeout(() => {
          this.#animator.animate(
            record.config.element,
            record.config.to,
            record.config.spring,
          );
          record.timerId = null;
        }, delay);
      } else {
        this.#animator.animate(
          record.config.element,
          record.config.to,
          record.config.spring,
        );
      }

      if (once) {
        this.#observer?.unobserve(entry.target);
      }
    }
  }
}
