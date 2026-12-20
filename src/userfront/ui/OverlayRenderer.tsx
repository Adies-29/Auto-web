/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { NavLinkItem } from '../types/index.ts';
import { GOOGLE_PLAY_URL } from '../config/storeLinks.ts';
import { createBrandLogo, createCloseIconSvg } from './icons.tsx';
import { h } from './jsx.tsx';
import { createPillLink } from './sharedComponents.tsx';

const BRAND_NAME = 'AUTO Mobile';
const PRIMARY_CTA_LABEL = 'Download Now';

const MENU_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Diagnostics', href: '#diagnostics' },
  { label: 'Maintenance', href: '#maintenance' },
  { label: 'Vehicle History', href: '#vehicle-history' },
  { label: 'Contact', href: '#contact' },
];

export interface OverlayRefs {
  loaderCurtain: HTMLElement;
  loaderWordmark: HTMLElement;
  loaderProgress: HTMLElement;
  menuRoot: HTMLElement;
  menuCloseIcon: HTMLElement;
}

/**
 * Renders the portaled overlays directly under document.body:
 * 1. Initial deep-navy Intro Loader curtain (z-[200])
 * 2. Fullscreen Navigation Menu overlay (z-[70])
 */
export class OverlayRenderer {
  readonly #mountedRoots: HTMLElement[] = [];

  public mount(target: HTMLElement = document.body): OverlayRefs {
    const loader = this.#buildLoader();
    const menu = this.#buildFullscreenMenu();

    target.append(menu.root, loader.curtain);
    this.#mountedRoots.push(menu.root, loader.curtain);

    return {
      loaderCurtain: loader.curtain,
      loaderWordmark: loader.wordmark,
      loaderProgress: loader.progressFill,
      menuRoot: menu.root,
      menuCloseIcon: menu.closeIcon,
    };
  }

  public destroy(): void {
    for (const root of this.#mountedRoots) {
      root.remove();
    }
    this.#mountedRoots.length = 0;
  }

  #buildLoader() {
    let wordmark!: HTMLElement;
    let progressFill!: HTMLElement;

    const curtain = (
      <div
        data-loader-curtain=""
        role="status"
        aria-label="Loading AUTO Mobile"
        className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8 bg-brand-deep text-white"
      >
        <div
          data-loader-wordmark=""
          className="flex items-center gap-3 opacity-0 will-change-transform"
          ref={(el) => {
            wordmark = el as HTMLElement;
          }}
        >
          {createBrandLogo('size-10')}
          <span className="text-2xl font-medium uppercase tracking-[0.2em]">
            {BRAND_NAME}
          </span>
        </div>

        <div className="w-40 h-px rounded-pill bg-white/20 overflow-hidden">
          <div
            data-loader-progress=""
            className="h-full w-full bg-white loader-progress-fill"
            ref={(el) => {
              progressFill = el as HTMLElement;
            }}
          />
        </div>
      </div>
    ) as HTMLElement;

    return { curtain, wordmark, progressFill };
  }

  #buildFullscreenMenu() {
    let closeIcon!: HTMLElement;
    const { link: ctaLink } = createPillLink(
      PRIMARY_CTA_LABEL,
      'light',
      GOOGLE_PLAY_URL,
      { 'data-menu-cta': '' },
    );

    const root = (
      <div
        data-menu-root=""
        aria-hidden="true"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation menu"
        className="fixed inset-0 z-[70] flex flex-col pointer-events-none"
      >
        <div data-menu-backdrop="" className="absolute inset-0 bg-brand-deep" />

        <div
          data-menu-panel=""
          className="relative z-10 flex h-full w-full flex-col p-2 sm:p-3 will-change-transform"
        >
          <div className="flex h-full flex-col justify-between p-6 sm:p-10 text-white">
            {/* Top bar */}
            <div className="flex items-center justify-between">
              <a
                href="#hero"
                data-menu-brand-link=""
                className="inline-flex items-center gap-2 text-base font-medium uppercase tracking-[0.2em]"
              >
                {createBrandLogo('size-5')}
                <span>{BRAND_NAME}</span>
              </a>

              <button
                type="button"
                aria-label="Close navigation menu"
                data-menu-close=""
                className="size-10 rounded-pill bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center text-white"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center will-change-transform"
                  ref={(el) => {
                    closeIcon = el as HTMLElement;
                  }}
                >
                  {createCloseIconSvg('size-4')}
                </span>
              </button>
            </div>

            {/* Center navigation */}
            <nav
              aria-label="Fullscreen navigation"
              className="flex flex-col items-start justify-center gap-2 my-auto"
            >
              {MENU_NAV_LINKS.map((item) => (
                <a
                  href={item.href}
                  data-menu-link=""
                  className="text-5xl sm:text-7xl font-medium tracking-[-0.02em] leading-[1.05] text-white hover:text-brand-light transition-colors will-change-transform"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Bottom row */}
            <div className="border-t border-white/15 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              {ctaLink}
              <p className="text-sm text-white/70">
                Flutter mobile app for Android &amp; iOS — OBD-II companion
              </p>
            </div>
          </div>
        </div>
      </div>
    ) as HTMLElement;

    return { root, closeIcon };
  }
}
