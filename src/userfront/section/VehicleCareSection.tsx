/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { VehicleCareCardItem } from '../types/index.ts';
import { createClipWords, createStackedClipLines } from '../ui/clip.tsx';
import { h } from '../ui/jsx.tsx';
import { createLiquidGlass } from '../ui/LiquidGlass.tsx';

export interface VehicleCareSectionRefs {
  section: HTMLElement;
  introImg: HTMLElement;
  titleLines: HTMLElement[];
  bodyWords: HTMLElement[];
  cards: Array<{ figure: HTMLElement; image: HTMLElement }>;
}


const CARE_CARDS: readonly VehicleCareCardItem[] = [
  {
    id: 'care-under-hood',
    image: '/assets/1.webp',
    title: 'Know What’s Under the Hood',
    description: 'Make diagnostic information easier to follow and act on.',
    alt: 'Open engine bay during a vehicle inspection',
    tone: 'clay',
  },
  {
    id: 'care-stay-ahead',
    image: '/assets/4.webp',
    title: 'Stay Ahead of Maintenance',
    description: 'Keep service plans and maintenance history organized.',
    alt: 'Modern vehicle being inspected at a professional workshop',
    tone: 'blue',
    offsetBottom: true,
  },
];

/**
 * Vehicle Care section (#maintenance) overlapping upward onto the Features section.
 */
export class VehicleCareSection {
  public render(): VehicleCareSectionRefs {
    const { node: titleNode, inners: titleLines } = createStackedClipLines([
      'Care For',
      'Your Car',
      'With Clarity',
    ]);
    const { node: bodyNode, inners: bodyWords } = createClipWords(
      'From understanding a warning light to keeping up with routine service, bring your vehicle information and maintenance activity into one organized place.',
    );

    let introImg!: HTMLElement;
    const cards: Array<{ figure: HTMLElement; image: HTMLElement }> = [];

    const section = (
      <section
        id="maintenance"
        aria-labelledby="maintenance-title"
        className="relative z-10 -mt-10 rounded-card-lg bg-background px-6 pt-16 pb-20 sm:px-10"
      >
        <div className="grid grid-cols-1 items-end gap-10 md:grid-cols-2">
          {/* Intro column */}
          <div className="max-w-[24rem]">
            <img
              src="/assets/3.webp"
              alt="Mechanic connecting a diagnostic tool to a vehicle"
              loading="lazy"
              className="size-16 rounded-card object-cover will-change-transform"
              ref={(el) => {
                introImg = el as HTMLElement;
              }}
            />

            <h2
              id="maintenance-title"
              className="mt-6 text-5xl font-medium leading-[0.95] tracking-[-0.02em] text-ink"
            >
              {titleNode}
            </h2>

            <p className="mt-6 max-w-[20rem] text-sm leading-relaxed text-ink-soft">
              {bodyNode}
            </p>

            {/* Link ajakan */}
            <a
              href="#diagnostics"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink underline-offset-4 hover:underline"
            >
              See how diagnostics work
              <span aria-hidden="true">→</span>
            </a>
          </div>

          {/* Two automotive image cards */}
          <div className="flex items-end gap-5">
            {CARE_CARDS.map((item) => {
              const marginClass = item.offsetBottom ? 'mb-8' : '';

              let figureEl!: HTMLElement;
              let imgEl!: HTMLElement;

              const node = (
                <figure
                  className={`relative flex-1 aspect-3/4 overflow-hidden rounded-card bg-surface will-change-transform ${marginClass}`}
                  ref={(el) => {
                    figureEl = el as HTMLElement;
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover will-change-transform"
                    ref={(el) => {
                      imgEl = el as HTMLElement;
                    }}
                  />
                  <figcaption
                    className="absolute inset-x-3 bottom-3"
                  >
                    {createLiquidGlass(
                      (
                        <div className="px-4 py-3 text-white">
                          <p className="text-sm font-medium leading-snug">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[0.65rem] text-white/85 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      ) as HTMLElement,
                      {
                        radius: 12,
                        tint: 'dark',
                      },
                    )}
                  </figcaption>
                </figure>
              );

              cards.push({ figure: figureEl, image: imgEl });
              return node;
            })}
          </div>
        </div>
      </section>
    ) as HTMLElement;

    return { section, introImg, titleLines, bodyWords, cards };
  }
}
