import type { AnimationController } from '../core/AnimationController.ts';
import type { ScrollController } from '../core/ScrollController.ts';
import type { Destroyable } from '../types/index.ts';

export interface MenuOverlayElements {
  root: HTMLElement;
  backdrop: HTMLElement;
  panel: HTMLElement;
  openButton: HTMLButtonElement | null;
  closeButton: HTMLButtonElement | null;
  navLinks: readonly HTMLAnchorElement[];
  ctaLink: HTMLAnchorElement | null;
}

export interface NavigationControllerOptions {
  anchorLinks: readonly HTMLAnchorElement[];
  menu?: MenuOverlayElements;
  animation: AnimationController;
  scroll: ScrollController;
}

const SCROLL_LOCK_KEY = 'menu';
const BACKDROP_SPRING = { tension: 260, friction: 30 } as const;
const PANEL_SPRING = { tension: 220, friction: 28 } as const;
const LINK_SPRING = { tension: 200, friction: 26 } as const;

/**
 * Coordinates in-page smooth-scroll navigation links and the portaled
 * fullscreen menu overlay.
 */
export class NavigationController implements Destroyable {
  readonly #menu?: MenuOverlayElements;
  readonly #animation: AnimationController;
  readonly #scroll: ScrollController;
  readonly #cleanupCallbacks: Array<() => void> = [];

  #isMenuOpen: boolean = false;
  #lastMenuTrigger: HTMLElement | null = null;

  constructor(options: NavigationControllerOptions) {
    this.#menu = options.menu;
    this.#animation = options.animation;
    this.#scroll = options.scroll;

    this.#bindAnchorLinks(options.anchorLinks);
    if (this.#menu) {
      this.#initializeMenuClosedState(this.#menu);
      this.#bindMenu(this.#menu);
    }
  }

  public get isMenuOpen(): boolean {
    return this.#isMenuOpen;
  }

  public openMenu(trigger?: HTMLElement | null): void {
    if (!this.#menu || this.#isMenuOpen) return;

    this.#isMenuOpen = true;
    this.#lastMenuTrigger = trigger ?? this.#menu.openButton;
    this.#menu.root.classList.remove('pointer-events-none');
    this.#menu.root.setAttribute('aria-hidden', 'false');
    this.#menu.openButton?.setAttribute('aria-expanded', 'true');
    this.#scroll.lock(SCROLL_LOCK_KEY);

    this.#animation.animator.animate(
      this.#menu.backdrop,
      { opacity: 1 },
      BACKDROP_SPRING,
    );
    this.#animation.animator.animate(
      this.#menu.panel,
      { opacity: 1, y: 0 },
      PANEL_SPRING,
      { from: { opacity: 0, y: -24 } },
    );

    this.#menu.navLinks.forEach((link, index) => {
      this.#animation.triggerReveal({
        element: link,
        from: { opacity: 0, y: 28 },
        to: { opacity: 1, y: 0 },
        spring: LINK_SPRING,
        delayMs: 120 + index * 70,
      });
    });
  }

  public closeMenu(restoreFocus: boolean = true): void {
    if (!this.#menu || !this.#isMenuOpen) return;

    this.#isMenuOpen = false;
    this.#menu.root.classList.add('pointer-events-none');
    this.#menu.root.setAttribute('aria-hidden', 'true');
    this.#menu.openButton?.setAttribute('aria-expanded', 'false');
    this.#scroll.unlock(SCROLL_LOCK_KEY);

    this.#animation.animator.animate(
      this.#menu.backdrop,
      { opacity: 0 },
      BACKDROP_SPRING,
    );
    this.#animation.animator.animate(
      this.#menu.panel,
      { opacity: 0, y: -24 },
      PANEL_SPRING,
    );

    if (restoreFocus) {
      this.#lastMenuTrigger?.focus();
    }
  }

  public destroy(): void {
    if (this.#isMenuOpen) {
      this.#scroll.unlock(SCROLL_LOCK_KEY);
      this.#isMenuOpen = false;
    }

    for (const cleanup of this.#cleanupCallbacks) {
      cleanup();
    }
    this.#cleanupCallbacks.length = 0;
  }

  #initializeMenuClosedState(menu: MenuOverlayElements): void {
    menu.root.classList.add('pointer-events-none');
    menu.root.setAttribute('aria-hidden', 'true');
    menu.openButton?.setAttribute('aria-expanded', 'false');
    this.#animation.animator.applyImmediate(menu.backdrop, { opacity: 0 });
    this.#animation.animator.applyImmediate(menu.panel, { opacity: 0, y: -24 });
  }

  #bindAnchorLinks(links: readonly HTMLAnchorElement[]): void {
    for (const link of links) {
      const onClick = (event: MouseEvent) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#') || href.length <= 1) return;

        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;

        event.preventDefault();
        if (this.#isMenuOpen) {
          this.closeMenu(false);
        }
        this.#scroll.scrollToTarget(target);
      };

      link.addEventListener('click', onClick);
      this.#cleanupCallbacks.push(() =>
        link.removeEventListener('click', onClick),
      );
    }
  }

  #bindMenu(menu: MenuOverlayElements): void {
    if (menu.openButton) {
      const onOpen = () => this.openMenu(menu.openButton);
      menu.openButton.addEventListener('click', onOpen);
      this.#cleanupCallbacks.push(() =>
        menu.openButton?.removeEventListener('click', onOpen),
      );
    }

    if (menu.closeButton) {
      const onClose = () => this.closeMenu(true);
      menu.closeButton.addEventListener('click', onClose);
      this.#cleanupCallbacks.push(() =>
        menu.closeButton?.removeEventListener('click', onClose),
      );
    }

    const onBackdropClick = () => this.closeMenu(true);
    menu.backdrop.addEventListener('click', onBackdropClick);
    this.#cleanupCallbacks.push(() =>
      menu.backdrop.removeEventListener('click', onBackdropClick),
    );

    if (menu.ctaLink) {
      const onCtaClick = () => this.closeMenu(false);
      menu.ctaLink.addEventListener('click', onCtaClick);
      this.#cleanupCallbacks.push(() =>
        menu.ctaLink?.removeEventListener('click', onCtaClick),
      );
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.#isMenuOpen) {
        event.preventDefault();
        this.closeMenu(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    this.#cleanupCallbacks.push(() =>
      window.removeEventListener('keydown', onKeyDown),
    );

    this.#bindAnchorLinks(menu.navLinks);
  }
}
