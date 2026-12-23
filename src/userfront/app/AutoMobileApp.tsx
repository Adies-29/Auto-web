import { LoaderController } from '../components/LoaderController.tsx';
import { NavigationController } from '../components/NavigationController.tsx';
import { DESIGN_CONSTANTS } from '../config/designConstants.ts';
import { AnimationController } from '../core/AnimationController.ts';
import { RootScaleController } from '../core/RootScaleController.ts';
import { ScrollController } from '../core/ScrollController.ts';
import {
  CapabilitiesBandSection,
  FeaturesSection,
  FooterSection,
  HeroSection,
  TestimonialsSection,
  TrustSection,
  VehicleCareSection,
} from '../index.tsx';
import type { LandingSectionsRefs } from '../index.tsx';
import { VehicleDataService } from '../services/VehicleDataService.ts';
import type { Destroyable } from '../types/index.ts';
import { OverlayRenderer } from '../ui/OverlayRenderer.tsx';
import { PageChoreographer } from '../ui/PageChoreographer.tsx';

/**
 * Lightweight application container for AUTO Mobile.
 * Composes standalone landing sections from src/section/ and connects them
 * with overlays, scroll/animation controllers, and lifecycle cleanup.
 */
export class AutoMobileApp implements Destroyable {
  readonly #rootScale: RootScaleController;
  readonly #animation: AnimationController;
  readonly #scroll: ScrollController;
  readonly #vehicleData: VehicleDataService;
  readonly #overlayRenderer: OverlayRenderer;
  readonly #readyListeners: Array<() => void> = [];
  readonly #cleanupCallbacks: Array<() => void> = [];

  #choreographer: PageChoreographer | null = null;
  #loader: LoaderController | null = null;
  #navigation: NavigationController | null = null;
  #isReady: boolean = false;

  constructor() {
    this.#rootScale = new RootScaleController({
      fontBase: DESIGN_CONSTANTS.fontBase,
      baseWidth: DESIGN_CONSTANTS.baseWidth,
      scaleCoef: DESIGN_CONSTANTS.scaleCoef,
    });
    this.#animation = new AnimationController();
    this.#scroll = new ScrollController(this.#animation.prefersReducedMotion);
    this.#vehicleData = new VehicleDataService();
    this.#overlayRenderer = new OverlayRenderer();
  }

  public init(): void {
    document.documentElement.classList.add('auto-mobile-active');
    document.body.classList.add('auto-mobile-active');
    this.#rootScale.init();
    this.#scroll.init();

    const mainRoot = document.querySelector<HTMLElement>('#app');
    if (!mainRoot) {
      throw new Error('AUTO Mobile mount element "#app" was not found.');
    }

    const sections = this.#mountSections(mainRoot);
    const overlays = this.#overlayRenderer.mount(document.body);

    this.#choreographer = new PageChoreographer({
      animation: this.#animation,
      scroll: this.#scroll,
      sections,
      overlays,
    });
    this.#choreographer.init();
    this.onReady(() => this.#choreographer?.playHeroEntrance());

    this.#wireShellControllers(sections.hero);
  }

  public onReady(listener: () => void): void {
    if (this.#isReady) {
      listener();
      return;
    }
    this.#readyListeners.push(listener);
  }

  public markReady(): void {
    if (this.#isReady) return;
    this.#isReady = true;
    for (const listener of this.#readyListeners) {
      listener();
    }
    this.#readyListeners.length = 0;
  }

  public destroy(): void {
    this.#loader?.destroy();
    this.#loader = null;

    this.#navigation?.destroy();
    this.#navigation = null;

    this.#choreographer?.destroy();
    this.#choreographer = null;

    for (const cleanup of this.#cleanupCallbacks) {
      cleanup();
    }
    this.#cleanupCallbacks.length = 0;

    this.#scroll.destroy();
    this.#animation.destroy();
    this.#rootScale.destroy();
    this.#overlayRenderer.destroy();
    document.documentElement.classList.remove('auto-mobile-active');
    document.body.classList.remove('auto-mobile-active');
  }

  #mountSections(mainRoot: HTMLElement): LandingSectionsRefs {
    mainRoot.replaceChildren();

    const hero = new HeroSection(this.#vehicleData).render();
    this.#cleanupCallbacks.push(hero.destroyBackgroundMedia);
    const trust = new TrustSection().render();
    const features = new FeaturesSection().render();
    const vehicleCare = new VehicleCareSection().render();
    const capabilities = new CapabilitiesBandSection().render();
    const testimonials = new TestimonialsSection().render();
    const footer = new FooterSection().render();

    mainRoot.append(
      hero.section,
      trust.section,
      features.section,
      vehicleCare.section,
      capabilities.section,
      testimonials.section,
      footer.section,
    );

    return {
      hero,
      trust,
      features,
      vehicleCare,
      capabilities,
      testimonials,
      footer,
    };
  }

  #wireShellControllers(hero: LandingSectionsRefs['hero']): void {
    const menuRoot = document.querySelector<HTMLElement>('[data-menu-root]');
    const menuBackdrop =
      menuRoot?.querySelector<HTMLElement>('[data-menu-backdrop]') ?? null;
    const menuPanel =
      menuRoot?.querySelector<HTMLElement>('[data-menu-panel]') ?? null;

    // Exclude menu overlay links so NavigationController binds each link once.
    const anchorLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    ).filter((link) => !link.hasAttribute('data-menu-link'));

    if (menuRoot && menuBackdrop && menuPanel) {
      this.#navigation = new NavigationController({
        anchorLinks,
        menu: {
          root: menuRoot,
          backdrop: menuBackdrop,
          panel: menuPanel,
          openButton:
            document.querySelector<HTMLButtonElement>('[data-menu-open]'),
          closeButton:
            menuRoot.querySelector<HTMLButtonElement>('[data-menu-close]'),
          navLinks: Array.from(
            menuRoot.querySelectorAll<HTMLAnchorElement>('[data-menu-link]'),
          ),
          ctaLink: menuRoot.querySelector<HTMLAnchorElement>('[data-menu-cta]'),
        },
        animation: this.#animation,
        scroll: this.#scroll,
      });
    } else {
      this.#navigation = new NavigationController({
        anchorLinks,
        animation: this.#animation,
        scroll: this.#scroll,
      });
    }

    const loaderCurtain =
      document.querySelector<HTMLElement>('[data-loader-curtain]');
    const loaderTitle =
      loaderCurtain?.querySelector<HTMLElement>('[data-loader-title]') ??
      null;
    const loaderFill =
      loaderCurtain?.querySelector<HTMLElement>('[data-loader-progress]') ??
      null;

    if (loaderCurtain && loaderTitle && loaderFill) {
      this.#loader = new LoaderController({
        elements: {
          curtain: loaderCurtain,
          title: loaderTitle,
          progressFill: loaderFill,
          heroTitle: hero.title,
        },
        animation: this.#animation,
        scroll: this.#scroll,
        heroMediaReady: hero.backgroundMediaReady,
        onReady: () => this.markReady(),
        onTitleArrived: () =>
          this.#choreographer?.finishHeroTitleEntrance(),
      });
      this.#loader.start();
    } else {
      this.markReady();
      this.#choreographer?.finishHeroTitleEntrance();
    }
  }
}
