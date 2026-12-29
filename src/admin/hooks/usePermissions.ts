import { useQuery } from '@tanstack/react-query';
import * as permissionsService from '../services/permissionsService';
import type { GetPermissionsParams } from '../services/permissionsService';

export const permissionsKeys = {
  all: ['permissions'] as const,
  list: (params?: GetPermissionsParams) =>
    ['permissions', 'list', params ?? {}] as const,
};

export const usePermissions = (
  params?: GetPermissionsParams,
  enabled = true,
) =>
  useQuery({
    queryKey: permissionsKeys.list(params),
    queryFn: () => permissionsService.getPermissions(params),
    enabled,
  });
