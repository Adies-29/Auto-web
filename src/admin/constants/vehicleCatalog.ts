import type { FuelType } from '../services/vehicleCatalogService';
export { getApiErrorMessage } from '../utils/error';

export const FUEL_TYPE_OPTIONS: readonly { value: FuelType; label: string }[] = [
  { value: 'PETROL', label: 'Bensin (PETROL)' },
  { value: 'DIESEL', label: 'Solar (DIESEL)' },
  { value: 'HYBRID', label: 'Hybrid (HYBRID)' },
  { value: 'EV', label: 'Listrik (EV)' },
];

export const FUEL_TYPE_SHORT_LABEL: Record<FuelType, string> = {
  PETROL: 'Bensin',
  DIESEL: 'Solar',
  HYBRID: 'Hybrid',
  EV: 'Listrik',
};

export const VISION_CLASS_NAMES = [
  'Daihatsu - Gran Max',
  'Honda - Brio',
  'Hyundai - Creta',
  'Toyota - Avanza G',
  'Toyota - Kijang Innova',
] as const;

export const TRANSMISSION_OPTIONS = ['MT', 'AT', 'CVT', 'IVT', 'DCT', 'E-CVT'] as const;

export const VIN_PREFIX_RULE_REGEX = /^[A-HJ-NPR-Z0-9]{4,9}$/;

export function normalizeVinPrefix(raw: string): string {
  return raw.replace(/[\s-]+/g, '').toUpperCase();
}

export function isValidVinPrefix(raw: string): boolean {
  return VIN_PREFIX_RULE_REGEX.test(normalizeVinPrefix(raw));
}
