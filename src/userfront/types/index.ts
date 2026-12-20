export interface SpringConfig {
  tension: number;
  friction: number;
}

export type SpringPropertyKey = 'opacity' | 'x' | 'y' | 'scale' | 'rotate';

export type SpringValues = Partial<Record<SpringPropertyKey, number>>;

export type EasingName = 'easeOutExpo' | 'easeOutQuart' | 'easeInOutCubic';

export interface ParallaxBindingConfig {
  element: HTMLElement;
  trigger: HTMLElement;
  axis: 'x' | 'y';
  from: number;
  to: number;
  unit: '%' | 'px';
}

export interface ClipRevealOptions {
  baseDelayMs?: number;
  staggerMs?: number;
  durationMs?: number;
  easing?: EasingName;
  initialYPercent?: number;
}

export interface InViewRevealConfig {
  element: HTMLElement;
  from: SpringValues;
  to: SpringValues;
  spring: SpringConfig;
  delayMs?: number;
  once?: boolean;
}

export interface HoverSpringConfig {
  trigger: HTMLElement;
  target: HTMLElement;
  from: SpringValues;
  to: SpringValues;
  spring: SpringConfig;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface HeroFeatureSlide {
  id: string;
  image: string;
  category: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  alt: string;
}

export interface CapabilitySlide {
  id: string;
  ghostWords: readonly [string, string, string, string];
  image: string;
  caption: string;
  descriptor: string;
  alt: string;
}

export interface FeatureRowItem {
  index: string;
  title: string;
  description: string;
  href: string;
}

export interface VehicleCareCardItem {
  id: string;
  image: string;
  title: string;
  description: string;
  alt: string;
  tone: 'clay' | 'blue';
  offsetBottom?: boolean;
}

export interface CapabilityMarkerItem {
  id: string;
  label: string;
  value: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  isPlaceholder: boolean;
}

export interface FooterColumn {
  heading: string;
  links: readonly NavLinkItem[];
}

export interface VehicleDemoStatus {
  badge: string;
  caption: string;
  connectionState: 'demo-preview' | 'disconnected';
  isDemoData: true;
  disclaimer: string;
  systemMarkers: readonly string[];
  image: string;
  alt: string;
}

export interface DiagnosticCodeReference {
  code: string;
  summary: string;
  isDemoSample: true;
  note: string;
}

export interface CarouselState {
  activeIndex: number;
  previousIndex: number;
  total: number;
}

export interface CarouselConfig {
  id: string;
  totalSlides: number;
  autoplayMs?: number;
  loop?: boolean;
  startPaused?: boolean;
  dotButtons?: readonly HTMLButtonElement[];
  prevButton?: HTMLButtonElement | null;
  nextButton?: HTMLButtonElement | null;
  activeDotClasses?: readonly string[];
  idleDotClasses?: readonly string[];
  onChange?: (state: CarouselState) => void;
}

export interface Destroyable {
  destroy(): void;
}
