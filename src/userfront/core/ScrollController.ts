import Lenis from 'lenis';
import type { Destroyable, ParallaxBindingConfig } from '../types/index.ts';

/**
 * Owns Lenis smooth scrolling, reference-counted scroll locking (for loader,
 * menu, and modal coordination), and viewport-progress parallax bindings.
 */
export class ScrollController implements Destroyable {
  readonly #prefersReducedMotion: boolean;
  readonly #lockReasons: Set<string> = new Set();
  readonly #parallaxBindings: ParallaxBindingConfig[] = [];
  readonly #onScrollOrResizeBound: () => void;
  #lenis: Lenis | null = null;
  #rafId: number | null = null;
  #parallaxScheduled: boolean = false;

  constructor(prefersReducedMotion: boolean = false) {
    this.#prefersReducedMotion = prefersReducedMotion;
    this.#onScrollOrResizeBound = () => this.#scheduleParallaxUpdate();
  }

  public init(): void {
    window.scrollTo(0, 0);

    if (!this.#prefersReducedMotion) {
      this.#lenis = new Lenis({
        smoothWheel: true,
        lerp: 0.1,
      });

      this.#lenis.on('scroll', this.#onScrollOrResizeBound);
      const tick = (time: number): void => {
        this.#lenis?.raf(time);
        this.#rafId = requestAnimationFrame(tick);
      };
      this.#rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('scroll', this.#onScrollOrResizeBound, {
      passive: true,
    });
    window.addEventListener('resize', this.#onScrollOrResizeBound, {
      passive: true,
    });

    this.#updateParallax();
  }

  public lock(reason: string): void {
    this.#lockReasons.add(reason);
    document.documentElement.classList.add('is-scroll-locked');
    this.#lenis?.stop();
  }

  public unlock(reason: string): void {
    this.#lockReasons.delete(reason);
    if (this.#lockReasons.size === 0) {
      document.documentElement.classList.remove('is-scroll-locked');
      this.#lenis?.start();
    }
  }

  public isLocked(): boolean {
    return this.#lockReasons.size > 0;
  }

  public scrollToTarget(target: string | HTMLElement): void {
    const element =
      typeof target === 'string'
        ? document.querySelector<HTMLElement>(target)
        : target;

    if (!element) return;

    if (this.#lenis && !this.isLocked()) {
      this.#lenis.scrollTo(element, { offset: 0 });
    } else {
      element.scrollIntoView({
        behavior: this.#prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }

  public addParallax(binding: ParallaxBindingConfig): void {
    this.#parallaxBindings.push(binding);
    this.#updateParallax();
  }

  public destroy(): void {
    window.removeEventListener('scroll', this.#onScrollOrResizeBound);
    window.removeEventListener('resize', this.#onScrollOrResizeBound);

    if (this.#rafId !== null) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }

    this.#lenis?.destroy();
    this.#lenis = null;
    this.#lockReasons.clear();
    this.#parallaxBindings.length = 0;
    document.documentElement.classList.remove('is-scroll-locked');
  }

  #scheduleParallaxUpdate(): void {
    if (this.#parallaxScheduled) return;
    this.#parallaxScheduled = true;
    requestAnimationFrame(() => {
      this.#parallaxScheduled = false;
      this.#updateParallax();
    });
  }

  #updateParallax(): void {
    if (this.#prefersReducedMotion || this.#parallaxBindings.length === 0) {
      return;
    }

    const viewportH = window.innerHeight || 1;

    for (const binding of this.#parallaxBindings) {
      const rect = binding.trigger.getBoundingClientRect();
      const total = viewportH + rect.height;
      // Progress: 0 when top enters bottom of viewport; 1 when bottom exits top.
      const rawProgress = (viewportH - rect.top) / total;
      const progress = Math.max(0, Math.min(1, rawProgress));
      const value = binding.from + (binding.to - binding.from) * progress;

      if (binding.axis === 'y') {
        binding.element.style.transform = `translate3d(0, ${value.toFixed(
          3,
        )}${binding.unit}, 0)`;
      } else {
        binding.element.style.transform = `translate3d(${value.toFixed(
          3,
        )}${binding.unit}, 0, 0)`;
      }
    }
  }
}
