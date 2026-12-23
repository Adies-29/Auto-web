import type { AnimationController } from '../core/AnimationController.ts';
import type { ScrollController } from '../core/ScrollController.ts';
import { DESIGN_CONSTANTS } from '../config/designConstants.ts';
import type { Destroyable } from '../types/index.ts';

export interface LoaderElements {
  curtain: HTMLElement;
  title: HTMLElement;
  progressFill: HTMLElement;
  heroTitle: HTMLElement;
}

export interface LoaderControllerOptions {
  elements: LoaderElements;
  animation: AnimationController;
  scroll: ScrollController;
  heroMediaReady: Promise<void>;
  onReady: () => void;
  onTitleArrived: () => void;
}

const SCROLL_LOCK_KEY = 'loader';
const TITLE_SPRING = { tension: 200, friction: 22 } as const;

/**
 * Keeps the intro curtain up until hero media is ready and the minimum display
 * time has elapsed. The maximum timer only protects the minimum-time gate when
 * the window load event never fires.
 */
export class LoaderController implements Destroyable {
  readonly #elements: LoaderElements;
  readonly #animation: AnimationController;
  readonly #scroll: ScrollController;
  readonly #heroMediaReady: Promise<void>;
  readonly #onReady: () => void;
  readonly #onTitleArrived: () => void;

  #minTimerId: number | null = null;
  #maxTimerId: number | null = null;
  #exitTimerId: number | null = null;
  #hasStartedExit: boolean = false;
  #mediaReady: boolean = false;
  #minimumElapsed: boolean = false;
  #destroyed: boolean = false;
  #onLoadBound: (() => void) | null = null;
  #titleFlight: Animation | null = null;

  constructor(options: LoaderControllerOptions) {
    this.#elements = options.elements;
    this.#animation = options.animation;
    this.#scroll = options.scroll;
    this.#heroMediaReady = options.heroMediaReady;
    this.#onReady = options.onReady;
    this.#onTitleArrived = options.onTitleArrived;
  }

  public start(): void {
    this.#scroll.lock(SCROLL_LOCK_KEY);
    void this.#heroMediaReady.then(() => {
      this.#mediaReady = true;
      this.#tryBeginExit();
    });

    const reduced = this.#animation.prefersReducedMotion;
    const minVisibleMs = reduced
      ? DESIGN_CONSTANTS.loader.reducedMinVisibleMs
      : DESIGN_CONSTANTS.loader.minVisibleMs;
    const progressDelayMs = reduced
      ? 0
      : DESIGN_CONSTANTS.loader.progressDelayMs;
    const progressDurationMs = Math.max(0, minVisibleMs - progressDelayMs);

    this.#animation.animator.animate(
      this.#elements.title,
      { opacity: 1, y: 0 },
      TITLE_SPRING,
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
      if (this.#minTimerId !== null || this.#minimumElapsed) return;
      this.#minTimerId = window.setTimeout(() => {
        this.#minTimerId = null;
        this.#minimumElapsed = true;
        this.#tryBeginExit();
      }, minVisibleMs);
    };

    if (document.readyState === 'complete') {
      scheduleMinCountdown();
    } else {
      this.#onLoadBound = () => scheduleMinCountdown();
      window.addEventListener('load', this.#onLoadBound, { once: true });
    }

    this.#maxTimerId = window.setTimeout(() => {
      this.#maxTimerId = null;
      if (this.#minTimerId !== null) {
        window.clearTimeout(this.#minTimerId);
        this.#minTimerId = null;
      }
      this.#minimumElapsed = true;
      this.#tryBeginExit();
    }, DESIGN_CONSTANTS.loader.maxVisibleMs);
  }

  public destroy(): void {
    this.#destroyed = true;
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
    this.#titleFlight?.cancel();
    this.#titleFlight = null;
    this.#animation.animator.cancel(this.#elements.title);
    this.#elements.title.remove();
    this.#scroll.unlock(SCROLL_LOCK_KEY);
  }

  #tryBeginExit(): void {
    if (
      this.#destroyed ||
      this.#hasStartedExit ||
      !this.#minimumElapsed ||
      !this.#mediaReady
    ) {
      return;
    }
    this.#beginExit();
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
      this.#elements.title.remove();
      this.#elements.curtain.remove();
      this.#onTitleArrived();
      return;
    }

    this.#flyTitleToHero();
    this.#elements.curtain.style.transition = `transform ${DESIGN_CONSTANTS.loader.exitMs}ms ${DESIGN_CONSTANTS.easings.easeInOutCubic}`;
    this.#elements.curtain.style.transform = 'translate3d(0, -105%, 0)';

    this.#exitTimerId = window.setTimeout(() => {
      this.#titleFlight?.cancel();
      this.#titleFlight = null;
      this.#elements.title.remove();
      this.#elements.curtain.remove();
      this.#onTitleArrived();
    }, DESIGN_CONSTANTS.loader.exitMs);
  }

  #flyTitleToHero(): void {
    const source = this.#elements.title.getBoundingClientRect();
    const targetWords =
      this.#elements.heroTitle.querySelectorAll<HTMLElement>('.clip-word');
    const firstTargetWord = targetWords[0];
    const lastTargetWord = targetWords[targetWords.length - 1];
    if (
      source.width === 0 ||
      source.height === 0 ||
      !firstTargetWord ||
      !lastTargetWord
    ) {
      return;
    }

    const target = firstTargetWord.getBoundingClientRect();
    const targetTextWidth =
      lastTargetWord.getBoundingClientRect().right - target.left;
    if (targetTextWidth <= 0) return;

    this.#animation.animator.cancel(this.#elements.title);
    this.#elements.title.remove();
    document.body.append(this.#elements.title);
    this.#elements.title.style.position = 'fixed';
    this.#elements.title.style.top = `${source.top}px`;
    this.#elements.title.style.left = `${source.left}px`;
    this.#elements.title.style.zIndex = '201';
    this.#elements.title.style.transformOrigin = 'top left';
    this.#elements.title.style.willChange = 'auto';
    this.#elements.title.style.transform = 'none';

    const deltaX = target.left - source.left;
    const deltaY = target.top - source.top;
    const scaleX = targetTextWidth / source.width;

    this.#titleFlight = this.#elements.title.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        {
          transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, 1)`,
        },
      ],
      {
        duration: DESIGN_CONSTANTS.loader.exitMs,
        easing: DESIGN_CONSTANTS.easings.easeInOutCubic,
        fill: 'forwards',
      },
    );
  }
}
