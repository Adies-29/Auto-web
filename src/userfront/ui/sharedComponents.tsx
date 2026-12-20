/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { createArrowIconSvg } from './icons.tsx';
import { h } from './jsx.tsx';

export type EyebrowTone = 'dark' | 'light';
export type PillVariant = 'light' | 'solid' | 'outline';
export type ArrowVariant = 'outline' | 'solid';
export type DotsTone = 'light' | 'dark';

export function createEyebrow(label: string, tone: EyebrowTone): HTMLElement {
  const wrapperClass =
    tone === 'light'
      ? 'inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-white/70'
      : 'inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-ink-soft';

  const dotClass =
    tone === 'light'
      ? 'size-1.5 rounded-pill bg-brand-light shrink-0'
      : 'size-1.5 rounded-pill bg-brand shrink-0';

  return (
    <p className={wrapperClass}>
      <span className={dotClass} aria-hidden="true" />
      {label}
    </p>
  ) as HTMLElement;
}

export interface PillButtonResult {
  button: HTMLButtonElement;
  arrow: HTMLElement;
}

export function createPillButton(
  label: string,
  variant: PillVariant,
  extraAttrs?: Record<string, string>,
): PillButtonResult {
  const variantClasses: Record<PillVariant, string> = {
    light: 'bg-background text-brand-deep hover:bg-brand-light hover:text-white',
    solid: 'bg-ink text-white hover:bg-brand-deep',
    outline: 'border border-current text-ink hover:bg-ink hover:text-white',
  };

  let arrowEl!: HTMLElement;

  const button = (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-pill px-7 py-3.5 text-sm font-medium uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-brand-light focus-visible:outline-offset-2 ${variantClasses[variant]}`}
      {...(extraAttrs ?? {})}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center will-change-transform"
        ref={(el) => {
          arrowEl = el as HTMLElement;
        }}
      >
        {createArrowIconSvg('size-4')}
      </span>
    </button>
  ) as HTMLButtonElement;

  return { button, arrow: arrowEl };
}

export interface PillLinkResult {
  link: HTMLAnchorElement;
  arrow: HTMLElement;
}

export function createPillLink(
  label: string,
  variant: PillVariant,
  href: string,
  extraAttrs?: Record<string, string>,
): PillLinkResult {
  const variantClasses: Record<PillVariant, string> = {
    light: 'bg-background text-brand-deep hover:bg-brand-light hover:text-white',
    solid: 'bg-ink text-white hover:bg-brand-deep',
    outline: 'border border-current text-ink hover:bg-ink hover:text-white',
  };

  let arrowEl!: HTMLElement;

  const link = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-pill px-7 py-3.5 text-sm font-medium uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-brand-light focus-visible:outline-offset-2 ${variantClasses[variant]}`}
      {...(extraAttrs ?? {})}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center will-change-transform"
        ref={(el) => {
          arrowEl = el as HTMLElement;
        }}
      >
        {createArrowIconSvg('size-4')}
      </span>
    </a>
  ) as HTMLAnchorElement;

  return { link, arrow: arrowEl };
}

export interface ArrowButtonResult {
  button: HTMLButtonElement;
  arrow: HTMLElement;
}

export function createCarouselArrowButton(
  direction: 'prev' | 'next',
  variant: ArrowVariant,
  ariaLabel: string,
): ArrowButtonResult {
  const variantClasses: Record<ArrowVariant, string> = {
    outline: 'border border-hairline bg-transparent text-ink hover:border-ink',
    solid:
      'border border-ink bg-ink text-white hover:bg-brand-deep hover:border-brand-deep',
  };

  let arrowEl!: HTMLElement;

  const button = (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`size-12 sm:size-14 rounded-pill flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-brand-light focus-visible:outline-offset-2 ${variantClasses[variant]}`}
    >
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center will-change-transform"
        ref={(el) => {
          arrowEl = el as HTMLElement;
        }}
      >
        {createArrowIconSvg('size-5', direction === 'prev')}
      </span>
    </button>
  ) as HTMLButtonElement;

  return { button, arrow: arrowEl };
}

export interface CarouselDotsResult {
  container: HTMLElement;
  buttons: HTMLButtonElement[];
  activeClasses: readonly string[];
  idleClasses: readonly string[];
}

export function createCarouselDots(
  count: number,
  tone: DotsTone,
  groupLabel: string,
): CarouselDotsResult {
  const activeClasses =
    tone === 'light' ? ['w-5', 'bg-white'] : ['w-5', 'bg-ink'];
  const idleClasses =
    tone === 'light' ? ['w-1.5', 'bg-white/40'] : ['w-1.5', 'bg-ghost'];

  const buttons: HTMLButtonElement[] = [];

  const container = (
    <div className="flex items-center gap-2" role="group" aria-label={groupLabel}>
      {Array.from({ length: count }, (_, i) => {
        const initialClasses =
          i === 0 ? activeClasses.join(' ') : idleClasses.join(' ');
        return (
          <button
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === 0 ? 'true' : undefined}
            className="p-1.5 rounded-pill focus-visible:outline-2 focus-visible:outline-brand-light focus-visible:outline-offset-2"
            ref={(el) => {
              buttons.push(el as HTMLButtonElement);
            }}
          >
            <span
              data-dot-pill=""
              className={`block h-1.5 rounded-pill transition-all duration-300 ${initialClasses}`}
            />
          </button>
        );
      })}
    </div>
  ) as HTMLElement;

  return { container, buttons, activeClasses, idleClasses };
}
