import type { CarouselConfig, CarouselState, Destroyable } from '../types/index.ts';

/**
 * Reusable carousel controller supporting manual controls (prev, next, dots),
 * wrap-around navigation, optional autoplay (gated until startAutoplay()),
 * and active dot class/aria-current synchronization.
 */
export class CarouselController implements Destroyable {
  readonly #id: string;
  readonly #totalSlides: number;
  readonly #autoplayMs: number | null;
  readonly #loop: boolean;
  readonly #dotButtons: readonly HTMLButtonElement[];
  readonly #prevButton: HTMLButtonElement | null;
  readonly #nextButton: HTMLButtonElement | null;
  readonly #activeDotClasses: readonly string[];
  readonly #idleDotClasses: readonly string[];
  readonly #onChange?: (state: CarouselState) => void;
  readonly #cleanupListeners: Array<() => void> = [];

  #activeIndex: number = 0;
  #autoplayTimerId: number | null = null;
  #autoplayEnabled: boolean = false;

  constructor(config: CarouselConfig) {
    this.#id = config.id;
    this.#totalSlides = Math.max(1, config.totalSlides);
    this.#autoplayMs = config.autoplayMs ?? null;
    this.#loop = config.loop ?? true;
    this.#dotButtons = config.dotButtons ?? [];
    this.#prevButton = config.prevButton ?? null;
    this.#nextButton = config.nextButton ?? null;
    this.#activeDotClasses = config.activeDotClasses ?? [];
    this.#idleDotClasses = config.idleDotClasses ?? [];
    this.#onChange = config.onChange;

    this.#bindControls();
    this.#syncDots();

    if (this.#autoplayMs && !config.startPaused) {
      this.startAutoplay();
    }
  }

  public get id(): string {
    return this.#id;
  }

  public get activeIndex(): number {
    return this.#activeIndex;
  }

  public goTo(targetIndex: number, resetAutoplay: boolean = true): void {
    const nextIndex = this.#normalizeIndex(targetIndex);
    if (nextIndex === this.#activeIndex) return;

    const previousIndex = this.#activeIndex;
    this.#activeIndex = nextIndex;
    this.#syncDots();

    this.#onChange?.({
      activeIndex: this.#activeIndex,
      previousIndex,
      total: this.#totalSlides,
    });

    if (resetAutoplay && this.#autoplayEnabled) {
      this.#restartAutoplayTimer();
    }
  }

  public next(resetAutoplay: boolean = true): void {
    this.goTo(this.#activeIndex + 1, resetAutoplay);
  }

  public prev(resetAutoplay: boolean = true): void {
    this.goTo(this.#activeIndex - 1, resetAutoplay);
  }

  public startAutoplay(): void {
    if (!this.#autoplayMs || this.#totalSlides <= 1) return;
    this.#autoplayEnabled = true;
    this.#restartAutoplayTimer();
  }

  public pauseAutoplay(): void {
    this.#autoplayEnabled = false;
    this.#clearAutoplayTimer();
  }

  public destroy(): void {
    this.pauseAutoplay();
    for (const cleanup of this.#cleanupListeners) {
      cleanup();
    }
    this.#cleanupListeners.length = 0;
  }

  #bindControls(): void {
    if (this.#prevButton) {
      const onPrev = () => this.prev(true);
      this.#prevButton.addEventListener('click', onPrev);
      this.#cleanupListeners.push(() =>
        this.#prevButton?.removeEventListener('click', onPrev),
      );
    }

    if (this.#nextButton) {
      const onNext = () => this.next(true);
      this.#nextButton.addEventListener('click', onNext);
      this.#cleanupListeners.push(() =>
        this.#nextButton?.removeEventListener('click', onNext),
      );
    }

    this.#dotButtons.forEach((button, index) => {
      const onDotClick = () => this.goTo(index, true);
      button.addEventListener('click', onDotClick);
      this.#cleanupListeners.push(() =>
        button.removeEventListener('click', onDotClick),
      );
    });
  }

  #normalizeIndex(index: number): number {
    if (this.#loop) {
      return ((index % this.#totalSlides) + this.#totalSlides) % this.#totalSlides;
    }
    return Math.max(0, Math.min(this.#totalSlides - 1, index));
  }

  #syncDots(): void {
    this.#dotButtons.forEach((button, index) => {
      const isActive = index === this.#activeIndex;
      if (isActive) {
        button.setAttribute('aria-current', 'true');
      } else {
        button.removeAttribute('aria-current');
      }

      const pill = button.querySelector<HTMLElement>('[data-dot-pill]');
      if (!pill) return;

      for (const cls of this.#idleDotClasses) {
        pill.classList.toggle(cls, !isActive);
      }
      for (const cls of this.#activeDotClasses) {
        pill.classList.toggle(cls, isActive);
      }
    });
  }

  #restartAutoplayTimer(): void {
    this.#clearAutoplayTimer();
    if (!this.#autoplayMs) return;
    this.#autoplayTimerId = window.setInterval(() => {
      this.next(false);
    }, this.#autoplayMs);
  }

  #clearAutoplayTimer(): void {
    if (this.#autoplayTimerId !== null) {
      window.clearInterval(this.#autoplayTimerId);
      this.#autoplayTimerId = null;
    }
  }
}
