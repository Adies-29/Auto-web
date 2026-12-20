import type { AnimationController } from '../core/AnimationController.ts';
import type { ScrollController } from '../core/ScrollController.ts';
import { DESIGN_CONSTANTS } from '../config/designConstants.ts';
import type { Destroyable } from '../types/index.ts';

export interface LoaderElements {
  curtain: HTMLElement;
  wordmark: HTMLElement;
  progressFill: HTMLElement;
}

export interface LoaderControllerOptions {
  elements: LoaderElements;
  animation: AnimationController;
  scroll: ScrollController;
  onReady: () => void;
}

const SCROLL_LOCK_KEY = 'loader';
const WORDMARK_SPRING = { tension: 200, friction: 22 } as const;

/**
 * Manages the initial deep-navy curtain loader:
 * MIN_VISIBLE_MS = 1400ms, MAX_VISIBLE_MS = 2600ms, EXIT_MS = 850ms.
 * Respects prefers-reduced-motion by shortening visibility and exiting immediately.
 */
export class LoaderController implements Destroyable {
  readonly #elements: LoaderElements;
  readonly #animation: AnimationController;
  readonly #scroll: ScrollController;
  readonly #onReady: () => void;

  #minTimerId: number | null = null;
  #maxTimerId: number | null = null;
  #exitTimerId: number | null = null;
  #hasStartedExit: boolean = false;
  #onLoadBound: (() => void) | null = null;

  constructor(options: LoaderControllerOptions) {
    this.#elements = options.elements;
    this.#animation = options.animation;
    this.#scroll = options.scroll;
    this.#onReady = options.onReady;
  }

  public start(): void {
    this.#scroll.lock(SCROLL_LOCK_KEY);

    const reduced = this.#animation.prefersReducedMotion;
    const minVisibleMs = reduced
      ? DESIGN_CONSTANTS.loader.reducedMinVisibleMs
      : DESIGN_CONSTANTS.loader.minVisibleMs;
    const progressDelayMs = reduced
      ? 0
      : DESIGN_CONSTANTS.loader.progressDelayMs;
    const progressDurationMs = Math.max(0, minVisibleMs - progressDelayMs);

    this.#animation.animator.animate(
      this.#elements.wordmark,
      { opacity: 1, y: 0 },
      WORDMARK_SPRING,
      { from: { opacity: 0, y: 16 } },
    );

    if (reduced) {
      this.#elements.progressFill.style.transform = 'scaleX(1)';
    } else {
      requestAnimationFrame(() => {
        this.#elements.progressFill.style.transition = `transform ${progressDurationMs}ms ${DESIGN_CONSTANTS.easings.easeInOutCubic} ${progressDelayMs}ms`;
        this.#elements.progressFill.style.transform = 'scaleX(1)';
      });
    }

    const scheduleMinCountdown = () => {
      if (this.#minTimerId !== null) return;
      this.#minTimerId = window.setTimeout(() => {
        this.#beginExit();
      }, minVisibleMs);
    };

    if (document.readyState === 'complete') {
      scheduleMinCountdown();
    } else {
      this.#onLoadBound = () => scheduleMinCountdown();
      window.addEventListener('load', this.#onLoadBound, { once: true });
    }

    this.#maxTimerId = window.setTimeout(() => {
      this.#beginExit();
    }, DESIGN_CONSTANTS.loader.maxVisibleMs);
  }

  public destroy(): void {
    if (this.#onLoadBound) {
      window.removeEventListener('load', this.#onLoadBound);
      this.#onLoadBound = null;
    }
    if (this.#minTimerId !== null) {
      window.clearTimeout(this.#minTimerId);
      this.#minTimerId = null;
    }
    if (this.#maxTimerId !== null) {
      window.clearTimeout(this.#maxTimerId);
      this.#maxTimerId = null;
    }
    if (this.#exitTimerId !== null) {
      window.clearTimeout(this.#exitTimerId);
      this.#exitTimerId = null;
    }
    this.#scroll.unlock(SCROLL_LOCK_KEY);
  }

  #beginExit(): void {
    if (this.#hasStartedExit) return;
    this.#hasStartedExit = true;

    if (this.#minTimerId !== null) {
      window.clearTimeout(this.#minTimerId);
      this.#minTimerId = null;
    }
    if (this.#maxTimerId !== null) {
      window.clearTimeout(this.#maxTimerId);
      this.#maxTimerId = null;
    }

    this.#scroll.unlock(SCROLL_LOCK_KEY);
    this.#onReady();

    if (this.#animation.prefersReducedMotion) {
      this.#elements.curtain.remove();
      return;
    }

    this.#elements.curtain.style.transition = `transform ${DESIGN_CONSTANTS.loader.exitMs}ms ${DESIGN_CONSTANTS.easings.easeInOutCubic}`;
    this.#elements.curtain.style.transform = 'translate3d(0, -105%, 0)';

    this.#exitTimerId = window.setTimeout(() => {
      this.#elements.curtain.remove();
    }, DESIGN_CONSTANTS.loader.exitMs);
  }
}
