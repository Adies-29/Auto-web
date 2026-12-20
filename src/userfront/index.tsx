export { HeroSection } from './section/HeroSection.tsx';
export type { HeroSectionRefs } from './section/HeroSection.tsx';

export { TrustSection } from './section/TrustSection.tsx';
export type { TrustSectionRefs } from './section/TrustSection.tsx';

export { FeaturesSection } from './section/FeaturesSection.tsx';
export type { FeaturesSectionRefs } from './section/FeaturesSection.tsx';

export { VehicleCareSection } from './section/VehicleCareSection.tsx';
export type { VehicleCareSectionRefs } from './section/VehicleCareSection.tsx';

export { CapabilitiesBandSection } from './section/CapabilitiesBandSection.tsx';
export type { CapabilitiesBandRefs } from './section/CapabilitiesBandSection.tsx';

export { TestimonialsSection } from './section/TestimonialsSection.tsx';
export type { TestimonialsSectionRefs } from './section/TestimonialsSection.tsx';

export { FooterSection } from './section/FooterSection.tsx';
export type { FooterSectionRefs } from './section/FooterSection.tsx';

import type { CapabilitiesBandRefs } from './section/CapabilitiesBandSection.tsx';
import type { FeaturesSectionRefs } from './section/FeaturesSection.tsx';
import type { FooterSectionRefs } from './section/FooterSection.tsx';
import type { HeroSectionRefs } from './section/HeroSection.tsx';
import type { TestimonialsSectionRefs } from './section/TestimonialsSection.tsx';
import type { TrustSectionRefs } from './section/TrustSection.tsx';
import type { VehicleCareSectionRefs } from './section/VehicleCareSection.tsx';

export interface LandingSectionsRefs {
  hero: HeroSectionRefs;
  trust: TrustSectionRefs;
  features: FeaturesSectionRefs;
  vehicleCare: VehicleCareSectionRefs;
  capabilities: CapabilitiesBandRefs;
  testimonials: TestimonialsSectionRefs;
  footer: FooterSectionRefs;
}
