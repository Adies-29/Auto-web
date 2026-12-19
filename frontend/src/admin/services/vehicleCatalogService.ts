import { api } from './api';

export type FuelType = 'PETROL' | 'DIESEL' | 'HYBRID' | 'EV';

export type VinPrefixRule = {
  id: string;
  wmi: string;
  vinPrefix: string;
  catalogId: string;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type VehicleCatalog = {
  id: string;
  brand: string;
  model: string;
  variant: string;
  engineCapacityCc: number;
  fuelType: FuelType;
  transmission: string | null;
  visionClassName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  vinRules?: VinPrefixRule[];
};

export type PendingVehicleOwner = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'ADMIN' | 'DRIVER';
};

export type PendingVehicle = {
  id: string;
  userId: string;
  catalogId: string | null;
  licensePlate: string;
  vin: string | null;
  brand: string;
  model: string;
  year: number;
  engineCapacityCc: number | null;
  verificationStatus: 'VERIFIED' | 'PENDING_CATALOG';
  currentOdometerKm: number;
  healthScore: number;
  healthStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
  createdAt: string;
  updatedAt: string;
  owner?: PendingVehicleOwner;
  catalog?: VehicleCatalog | null;
};

export type GetVehicleCatalogsParams = {
  brand?: string;
  search?: string;
  visionClassName?: string;
  fuelType?: FuelType;
  includeInactive?: boolean;
};

export type CreateVehicleCatalogInput = {
  brand: string;
  model: string;
  variant: string;
  engineCapacityCc: number;
  fuelType?: FuelType;
  transmission?: string;
  visionClassName?: string;
  isActive?: boolean;
};

export type UpdateVehicleCatalogInput = Partial<CreateVehicleCatalogInput>;

export type CreateVinPrefixRuleInput = {
  vinPrefix: string;
  notes?: string;
  isActive?: boolean;
};

export type ResolvePendingVinInput = {
  vehicleId: string;
  catalogId: string;
  saveVinPrefixRule?: boolean;
  vinPrefix?: string;
  notes?: string;
  resolveMatchingPendingVehicles?: boolean;
};

export type ResolvePendingVinResult = {
  resolvedVehicle: PendingVehicle;
  savedRule: VinPrefixRule | null;
  batchUpdatedCount: number;
};

export const getVehicleCatalogs = (params?: GetVehicleCatalogsParams) =>
  api
    .get<VehicleCatalog[]>('/vehicle-catalogs', { params })
    .then((res) => res.data);

export const getVehicleCatalogById = (id: string) =>
  api
    .get<VehicleCatalog>(`/vehicle-catalogs/${encodeURIComponent(id)}`)
    .then((res) => res.data);

export const createVehicleCatalog = (input: CreateVehicleCatalogInput) =>
  api.post<VehicleCatalog>('/vehicle-catalogs', input).then((res) => res.data);

export const updateVehicleCatalog = (
  id: string,
  input: UpdateVehicleCatalogInput,
) =>
  api
    .patch<VehicleCatalog>(
      `/vehicle-catalogs/${encodeURIComponent(id)}`,
      input,
    )
    .then((res) => res.data);

export const deactivateVehicleCatalog = (id: string) =>
  api
    .delete<{ deactivated: boolean; id: string; isActive: boolean }>(
      `/vehicle-catalogs/${encodeURIComponent(id)}`,
    )
    .then((res) => res.data);

export const getVinRules = (catalogId: string) =>
  api
    .get<VinPrefixRule[]>(
      `/vehicle-catalogs/${encodeURIComponent(catalogId)}/vin-rules`,
    )
    .then((res) => res.data);

export const createVinRule = (
  catalogId: string,
  input: CreateVinPrefixRuleInput,
) =>
  api
    .post<VinPrefixRule>(
      `/vehicle-catalogs/${encodeURIComponent(catalogId)}/vin-rules`,
      input,
    )
    .then((res) => res.data);

export const deleteVinRule = (ruleId: string) =>
  api
    .delete<{ deleted: boolean; id: string }>(
      `/vehicle-catalogs/vin-rules/${encodeURIComponent(ruleId)}`,
    )
    .then((res) => res.data);

export const getPendingVehicles = () =>
  api
    .get<PendingVehicle[]>('/vehicle-catalogs/pending-vehicles')
    .then((res) => res.data);

export const resolvePendingVin = (input: ResolvePendingVinInput) =>
  api
    .post<ResolvePendingVinResult>('/vehicle-catalogs/resolve-vin', input)
    .then((res) => res.data);
