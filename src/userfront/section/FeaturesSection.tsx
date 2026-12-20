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

let openItem: HTMLElement | null = null;

const setOpen = (li: HTMLElement, open: boolean): void => {
  li.classList.toggle('is-open', open);
  li.querySelector('button')?.setAttribute('aria-expanded', String(open));
  if (open) openItem = li;
  else if (openItem === li) openItem = null;
};

// Klik/tap di luar semua card = tutup (berguna untuk layar sentuh)
document.addEventListener('pointerdown', (e) => {
  if (openItem && !openItem.contains(e.target as Node)) setOpen(openItem, false);
});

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

        <ul className="-mx-4 mt-14 sm:-mx-6">
          {FEATURE_ROWS.map((row, index) => {
            const isLast = index === FEATURE_ROWS.length - 1;
            const screens = FEATURE_SCREENS[row.index] ?? [];

            let linkEl!: HTMLElement;
            let innerEl!: HTMLElement;
            let arrowEl!: HTMLElement;

            const item = (
              <li
                className={[
                  'group relative rounded-[1.75rem] px-4 sm:px-6',
                  'transition-colors duration-300',
                  '[&.is-open]:bg-background',
                  'before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-hairline before:transition-opacity before:duration-300 sm:before:inset-x-6',
                  '[&.is-open]:before:opacity-0',
                  isLast
                    ? 'after:absolute after:inset-x-4 after:bottom-0 after:h-px after:bg-hairline after:transition-opacity after:duration-300 sm:after:inset-x-6 [&.is-open]:after:opacity-0'
                    : '',
                ].join(' ')}
              >
                <button
                  type="button"
                  aria-expanded="false"
                  className="block w-full cursor-pointer text-left focus-visible:outline-none"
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
                      className="flex size-11 shrink-0 items-center justify-center rounded-pill border border-hairline text-ink transition-all duration-300 group-[.is-open]:rotate-45 group-[.is-open]:bg-ink group-[.is-open]:text-white"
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
                </button>

                {/* Accordion: tampilan HP (hanya layar md ke atas) */}
                <div
                  aria-hidden="true"
                  className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-[.is-open]:grid-rows-[1fr] motion-reduce:transition-none"
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="flex items-end gap-4 overflow-x-auto pb-8 pr-4 opacity-0 transition-opacity duration-500 group-[.is-open]:opacity-100 motion-reduce:transition-none md:pl-16">
                      {screens.map((src, i) =>
                        renderPhone(src, `${row.title} screenshot ${i + 1}`),
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ) as HTMLElement;

            linkEl.addEventListener('click', (e: MouseEvent) => {
              e.preventDefault(); // klik = buka/tutup, bukan pindah ke anchor
              const willOpen = !item.classList.contains('is-open');
              if (willOpen && openItem && openItem !== item) setOpen(openItem, false);
              setOpen(item, willOpen);
            });

            // Kursor (mouse) keluar dari card = tutup otomatis
            item.addEventListener('pointerleave', (e: PointerEvent) => {
              if (e.pointerType === 'mouse') setOpen(item, false);
            });

            // Esc menutup saat fokus ada di dalam card
            item.addEventListener('keydown', (e: KeyboardEvent) => {
              if (e.key === 'Escape') setOpen(item, false);
            });

            rows.push({ link: linkEl, inner: innerEl, arrow: arrowEl });
            return item;
          })}
        </ul>
      </section>
    ) as HTMLElement;

    return { section, titleLines, rows };
  }
}
