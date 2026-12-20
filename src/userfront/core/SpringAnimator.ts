import type {
  Destroyable,
  SpringConfig,
  SpringPropertyKey,
  SpringValues,
} from '../types/index.ts';

interface SpringTrack {
  value: number;
  target: number;
  velocity: number;
}

interface ElementSpringJob {
  element: HTMLElement;
  config: SpringConfig;
  tracks: Partial<Record<SpringPropertyKey, SpringTrack>>;
  onComplete?: () => void;
}

const PROPERTY_DEFAULTS: Record<SpringPropertyKey, number> = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
};

const SETTLE_POSITION_EPSILON = 0.01;
const SETTLE_VELOCITY_EPSILON = 0.01;
const MAX_FRAME_DT = 0.05;

/**
 * Lightweight, typed spring integrator driven by requestAnimationFrame.
 * Animates transform (x, y, scale, rotate) and opacity using the exact
 * spring equation defined in the AUTO Mobile specification.
 */
export class SpringAnimator implements Destroyable {
  readonly #jobs: Map<HTMLElement, ElementSpringJob> = new Map();
  readonly #prefersReducedMotion: boolean;
  #rafId: number | null = null;
  #lastTimestamp: number = 0;

  constructor(prefersReducedMotion: boolean = false) {
    this.#prefersReducedMotion = prefersReducedMotion;
  }

  public applyImmediate(element: HTMLElement, values: SpringValues): void {
    const existing = this.#jobs.get(element);
    const tracks: Partial<Record<SpringPropertyKey, SpringTrack>> = existing
      ? { ...existing.tracks }
      : {};

    for (const [rawKey, rawVal] of Object.entries(values)) {
      if (rawVal === undefined) continue;
      const key = rawKey as SpringPropertyKey;
      tracks[key] = { value: rawVal, target: rawVal, velocity: 0 };
    }

    this.#jobs.delete(element);
    this.#writeStyles(element, tracks);
  }

  public animate(
    element: HTMLElement,
    to: SpringValues,
    config: SpringConfig,
    options?: { from?: SpringValues; onComplete?: () => void },
  ): void {
    if (this.#prefersReducedMotion) {
      this.applyImmediate(element, to);
      options?.onComplete?.();
      return;
    }

    const existing = this.#jobs.get(element);
    const tracks: Partial<Record<SpringPropertyKey, SpringTrack>> = existing
      ? { ...existing.tracks }
      : {};

    const keys = new Set<SpringPropertyKey>([
      ...(Object.keys(options?.from ?? {}) as SpringPropertyKey[]),
      ...(Object.keys(to) as SpringPropertyKey[]),
    ]);

    for (const key of keys) {
      const targetVal = to[key];
      const fromVal = options?.from?.[key];
      const prevTrack = tracks[key];

      const initialValue =
        fromVal ?? prevTrack?.value ?? PROPERTY_DEFAULTS[key];
      const finalTarget =
        targetVal ?? prevTrack?.target ?? PROPERTY_DEFAULTS[key];

      tracks[key] = {
        value: initialValue,
        target: finalTarget,
        velocity: fromVal !== undefined ? 0 : (prevTrack?.velocity ?? 0),
      };
    }

    this.#jobs.set(element, {
      element,
      config,
      tracks,
      onComplete: options?.onComplete,
    });

    this.#writeStyles(element, tracks);
    this.#ensureLoop();
  }

  public cancel(element: HTMLElement): void {
    this.#jobs.delete(element);
  }

  public destroy(): void {
    if (this.#rafId !== null) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
    this.#jobs.clear();
  }

  #ensureLoop(): void {
    if (this.#rafId !== null) return;
    this.#lastTimestamp = performance.now();
    this.#rafId = requestAnimationFrame((now) => this.#tick(now));
  }

  #tick(now: number): void {
    const dt = Math.min((now - this.#lastTimestamp) / 1000, MAX_FRAME_DT);
    this.#lastTimestamp = now;

    const completed: Array<{ element: HTMLElement; onComplete?: () => void }> =
      [];

    for (const [element, job] of this.#jobs.entries()) {
      const { tension, friction } = job.config;
      let isJobSettled = true;

      for (const track of Object.values(job.tracks)) {
        if (!track) continue;

        track.velocity +=
          (-tension * (track.value - track.target) - friction * track.velocity) *
          dt;
        track.value += track.velocity * dt;

        const posDiff = Math.abs(track.value - track.target);
        const speed = Math.abs(track.velocity);

        if (
          posDiff > SETTLE_POSITION_EPSILON ||
          speed > SETTLE_VELOCITY_EPSILON
        ) {
          isJobSettled = false;
        } else {
          track.value = track.target;
          track.velocity = 0;
        }
      }

      this.#writeStyles(element, job.tracks);

      if (isJobSettled) {
        completed.push({ element, onComplete: job.onComplete });
      }
    }

    for (const item of completed) {
      this.#jobs.delete(item.element);
      item.onComplete?.();
    }

    if (this.#jobs.size > 0) {
      this.#rafId = requestAnimationFrame((next) => this.#tick(next));
    } else {
      this.#rafId = null;
    }
  }

  #writeStyles(
    element: HTMLElement,
    tracks: Partial<Record<SpringPropertyKey, SpringTrack>>,
  ): void {
    if (tracks.opacity !== undefined) {
      const clamped = Math.max(0, Math.min(1, tracks.opacity.value));
      element.style.opacity = clamped.toFixed(4);
    }

    const transforms: string[] = [];
    if (tracks.x !== undefined || tracks.y !== undefined) {
      const xVal = tracks.x?.value ?? 0;
      const yVal = tracks.y?.value ?? 0;
      transforms.push(`translate3d(${xVal.toFixed(2)}px, ${yVal.toFixed(2)}px, 0)`);
    }
    if (tracks.scale !== undefined) {
      transforms.push(`scale(${tracks.scale.value.toFixed(4)})`);
    }
    if (tracks.rotate !== undefined) {
      transforms.push(`rotate(${tracks.rotate.value.toFixed(2)}deg)`);
    }

    if (transforms.length > 0) {
      element.style.transform = transforms.join(' ');
    }
  }
}
