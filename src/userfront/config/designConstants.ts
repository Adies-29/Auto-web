/**
 * Pure numeric timing, easing, and responsive scaling constants.
 * Section copy and marketing text live directly inside each file in src/section/.
 */
export const DESIGN_CONSTANTS = {
  fontBase: 16,
  baseWidth: 1920,
  scaleCoef: 0.6666,
  hoverDisableBreakpointPx: 768,
  loader: {
    minVisibleMs: 1400,
    maxVisibleMs: 2600,
    exitMs: 850,
    progressDelayMs: 120,
    reducedMinVisibleMs: 200,
  },
  heroCarouselAutoplayMs: 3800,
  easings: {
    easeOutExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeOutQuart: 'cubic-bezier(0.25, 1, 0.5, 1)',
    easeInOutCubic: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
} as const;
