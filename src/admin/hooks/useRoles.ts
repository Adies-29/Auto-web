import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as rolesService from '../services/rolesService';
import type {
  CreateRoleInput,
  UpdateRoleInput,
} from '../services/rolesService';

export const rolesKeys = {
  all: ['roles'] as const,
  detail: (id: string) => ['roles', 'detail', id] as const,
  users: (id: string) => ['roles', 'users', id] as const,
};

export const useRoles = (enabled = true) =>
  useQuery({
    queryKey: rolesKeys.all,
    queryFn: rolesService.getRoles,
    enabled,
  });

export const useRoleById = (id: string | null, enabled = true) =>
  useQuery({
    queryKey: rolesKeys.detail(id ?? ''),
    queryFn: () => rolesService.getRoleById(id!),
    enabled: Boolean(id) && enabled,
  });

export const useRoleUsers = (id: string | null, enabled = true) =>
  useQuery({
    queryKey: rolesKeys.users(id ?? ''),
    queryFn: () => rolesService.getRoleUsers(id!),
    enabled: Boolean(id) && enabled,
  });

export const useCreateRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => rolesService.createRole(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateRoleInput }) =>
      rolesService.updateRole(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rolesService.deleteRole(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);
    },
  });
};

export const useReplaceRolePermissions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      permissionIds,
    }: {
      id: string;
      permissionIds: string[];
    }) => rolesService.replaceRolePermissions(id, permissionIds),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);
    },
  });
};
