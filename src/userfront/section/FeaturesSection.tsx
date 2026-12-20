/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FeatureRowItem } from '../types/index.ts';
import { createStackedClipLines } from '../ui/clip.tsx';
import { createArrowIconSvg } from '../ui/icons.tsx';
import { h } from '../ui/jsx.tsx';
import { createEyebrow } from '../ui/sharedComponents.tsx';

export interface FeaturesSectionRefs {
  section: HTMLElement;
  titleLines: HTMLElement[];
  rows: Array<{ link: HTMLElement; inner: HTMLElement; arrow: HTMLElement }>;
}

const FEATURE_ROWS: readonly FeatureRowItem[] = [
  {
    index: '01',
    title: 'OBD-II Diagnostics',
    description:
      'Read diagnostic trouble codes and understand what your vehicle is reporting.',
    href: '#diagnostics',
  },
  {
    index: '02',
    title: 'Live Vehicle Monitoring',
    description:
      'View the vehicle data made available through your connected OBD-II adapter.',
    href: '#vehicle-history',
  },
  {
    index: '03',
    title: 'Maintenance Management',
    description:
      'Organize service schedules, reminders, and maintenance records.',
    href: '#maintenance',
  },
  {
    index: '04',
    title: 'Vehicle History',
    description:
      'Keep diagnostics, repairs, and maintenance activity in one timeline.',
    href: '#vehicle-history',
  },
  {
    index: '05',
    title: 'AI Assistant',
    description:
      'Ask questions about warning lights, trouble codes, and maintenance in plain language.',
    href: '#trust',
},
];

const FEATURE_SCREENS: Record<string, readonly string[]> = {
  '01': ['/assets/app/diagnostics-1.webp', '/assets/app/diagnostics-2.webp', '/assets/app/diagnostics-3.webp'],
  '02': ['/assets/app/live-1.webp', '/assets/app/live-2.webp', '/assets/app/live-3.webp'],
  '03': ['/assets/app/maintenance-1.webp', '/assets/app/maintenance-2.webp', '/assets/app/maintenance-3.webp'],
  '04': ['/assets/app/history-1.webp', '/assets/app/history-2.webp', '/assets/app/history-3.webp'],
  '05': ['/assets/app/ai-1.webp', '/assets/app/ai-2.webp', '/assets/app/ai-3.webp'],
};

function renderPhone(src: string, alt: string): HTMLElement {
  return (
    <div className="aspect-[9/19] w-28 shrink-0 overflow-hidden rounded-[1.6rem] border-[5px] border-ink bg-ink shadow-xl sm:w-36">
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-surface px-2 text-center text-[0.6rem] uppercase tracking-wider text-ink-soft">
          App screenshot
        </div>
      )}
    </div>
  ) as HTMLElement;
}

export class FeaturesSection {
  public render(): FeaturesSectionRefs {
    const { node: titleNode, inners: titleLines } = createStackedClipLines([
      'More clarity',
      'for every drive',
    ]);

    const rows: Array<{ link: HTMLElement; inner: HTMLElement; arrow: HTMLElement }> =
      [];

    const section = (
      <section
        id="diagnostics"
        aria-labelledby="features-title"
        className="bg-surface px-6 py-24 sm:px-10"
      >
        {createEyebrow('Vehicle intelligence', 'dark')}

        <h2
          id="features-title"
          className="mt-4 text-5xl font-medium leading-[0.95] tracking-[-0.02em] text-ink"
        >
          {titleNode}
        </h2>

        <ul className="mt-14">
          {FEATURE_ROWS.map((row, index) => {
            const borderClass =
              index === FEATURE_ROWS.length - 1
                ? 'border-t border-b border-hairline'
                : 'border-t border-hairline';
            const screens = FEATURE_SCREENS[row.index] ?? [];

            let linkEl!: HTMLElement;
            let innerEl!: HTMLElement;
            let arrowEl!: HTMLElement;

            const item = (
              <li
                className={`group transition-colors hover:bg-background/60 focus-within:bg-background ${borderClass}`}
              >
                <a
                  href={row.href}
                  className="block focus-visible:outline-none"
                  ref={(el) => {
                    linkEl = el as HTMLElement;
                  }}
                >
                  <div
                    className="flex items-center gap-6 py-7 will-change-transform"
                    ref={(el) => {
                      innerEl = el as HTMLElement;
                    }}
                  >
                    <span className="w-10 shrink-0 text-sm font-medium text-ink-soft">
                      {row.index}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
                        {row.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">{row.description}</p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex size-11 shrink-0 items-center justify-center rounded-pill border border-hairline text-ink transition-all duration-300 group-hover:rotate-45 group-hover:bg-ink group-hover:text-white group-focus-within:rotate-45 group-focus-within:bg-ink group-focus-within:text-white"
                    >
                      <span
                        className="inline-flex items-center justify-center will-change-transform"
                        ref={(el) => {
                          arrowEl = el as HTMLElement;
                        }}
                      >
                        {createArrowIconSvg('size-4')}
                      </span>
                    </span>
                  </div>
                </a>

                {/* Accordion: tampilan HP (hanya layar md ke atas) */}
                <div
                  aria-hidden="true"
                  className="hidden grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr] motion-reduce:transition-none md:grid"
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="flex items-end gap-4 pb-8 pl-16 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                      {screens.map((src, i) =>
                        renderPhone(src, `${row.title} screenshot ${i + 1}`),
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );

            rows.push({ link: linkEl, inner: innerEl, arrow: arrowEl });
            return item;
          })}
        </ul>
      </section>
    ) as HTMLElement;

    return { section, titleLines, rows };
  }
}
