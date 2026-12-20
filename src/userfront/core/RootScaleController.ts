import type { Destroyable } from '../types/index.ts';

export interface RootScaleOptions {
  fontBase: number;
  baseWidth: number;
  scaleCoef: number;
}

/**
 * Manages adaptive root font-size scaling above the 1920px design base width.
 * At or below 1920px, clears the inline style so the CSS media queries in
 * src/styles.css control scaling cleanly.
 */
export class RootScaleController implements Destroyable {
  readonly #fontBase: number;
  readonly #baseWidth: number;
  readonly #scaleCoef: number;
  readonly #onResizeBound: () => void;

  constructor(options: RootScaleOptions) {
    this.#fontBase = options.fontBase;
    this.#baseWidth = options.baseWidth;
    this.#scaleCoef = options.scaleCoef;
    this.#onResizeBound = () => this.update();
  }

  public init(): void {
    this.update();
    window.addEventListener('resize', this.#onResizeBound, { passive: true });
  }

  public update(): void {
    const reduction =
      ((this.#baseWidth - window.innerWidth) / this.#baseWidth) *
      100 *
      this.#scaleCoef;
    const size = this.#fontBase - (this.#fontBase * reduction) / 100;
    const root = document.documentElement;

    if (size > this.#fontBase) {
      root.style.fontSize = `${size}px`;
    } else {
      root.style.removeProperty('font-size');
    }
  }

  public destroy(): void {
    window.removeEventListener('resize', this.#onResizeBound);
    document.documentElement.style.removeProperty('font-size');
  }
}
