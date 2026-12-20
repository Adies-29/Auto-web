import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as catalogService from '../services/vehicleCatalogService';
import type {
  CreateVehicleCatalogInput,
  CreateVinPrefixRuleInput,
  GetVehicleCatalogsParams,
  ResolvePendingVinInput,
  UpdateVehicleCatalogInput,
} from '../services/vehicleCatalogService';

export const vehicleCatalogKeys = {
  all: ['vehicle-catalogs'] as const,
  list: (params?: GetVehicleCatalogsParams) =>
    ['vehicle-catalogs', 'list', params ?? {}] as const,
  vinRules: (catalogId: string) =>
    ['vehicle-catalogs', 'vin-rules', catalogId] as const,
  pendingVehicles: ['vehicle-catalogs', 'pending-vehicles'] as const,
};

export const useVehicleCatalogs = (
  params?: GetVehicleCatalogsParams,
  enabled = true,
) =>
  useQuery({
    queryKey: vehicleCatalogKeys.list(params),
    queryFn: () => catalogService.getVehicleCatalogs(params),
    enabled,
  });

export const useVinRules = (catalogId: string | null, enabled = true) =>
  useQuery({
    queryKey: vehicleCatalogKeys.vinRules(catalogId ?? ''),
    queryFn: () => catalogService.getVinRules(catalogId!),
    enabled: Boolean(catalogId) && enabled,
  });

export const usePendingVehicles = (enabled = true) =>
  useQuery({
    queryKey: vehicleCatalogKeys.pendingVehicles,
    queryFn: catalogService.getPendingVehicles,
    enabled,
  });

export const useCreateVehicleCatalog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateVehicleCatalogInput) =>
      catalogService.createVehicleCatalog(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all });
    },
  });
};

export const useUpdateVehicleCatalog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateVehicleCatalogInput;
    }) => catalogService.updateVehicleCatalog(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all });
    },
  });
};

export const useDeactivateVehicleCatalog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => catalogService.deactivateVehicleCatalog(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all });
    },
  });
};

export const useCreateVinRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      catalogId,
      input,
    }: {
      catalogId: string;
      input: CreateVinPrefixRuleInput;
    }) => catalogService.createVinRule(catalogId, input),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: vehicleCatalogKeys.vinRules(variables.catalogId),
        }),
        queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all }),
      ]);
    },
  });
};

export const useDeleteVinRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ruleId }: { catalogId: string; ruleId: string }) =>
      catalogService.deleteVinRule(ruleId),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: vehicleCatalogKeys.vinRules(variables.catalogId),
        }),
        queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all }),
      ]);
    },
  });
};

export const useResolvePendingVin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ResolvePendingVinInput) =>
      catalogService.resolvePendingVin(input),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: vehicleCatalogKeys.all }),
        queryClient.invalidateQueries({
          queryKey: vehicleCatalogKeys.vinRules(variables.catalogId),
        }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'stats'] }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'fleet-live'] }),
      ]);
    },
  });
};
