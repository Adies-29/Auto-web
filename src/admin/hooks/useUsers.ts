import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as usersService from '../services/usersService';
import type {
  CreateUserInput,
  GetUsersParams,
  UpdateUserInput,
} from '../services/usersService';

export const usersKeys = {
  all: ['users'] as const,
  list: (params?: GetUsersParams) => ['users', 'list', params ?? {}] as const,
  detail: (id: string) => ['users', 'detail', id] as const,
  roles: (id: string) => ['users', 'roles', id] as const,
};

export const useUsers = (params?: GetUsersParams, enabled = true) =>
  useQuery({
    queryKey: usersKeys.list(params),
    queryFn: () => usersService.getUsers(params),
    enabled,
  });

export const useUserById = (id: string | null, enabled = true) =>
  useQuery({
    queryKey: usersKeys.detail(id ?? ''),
    queryFn: () => usersService.getUserById(id!),
    enabled: Boolean(id) && enabled,
  });

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersService.createUser(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'stats'] }),
      ]);
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) =>
      usersService.updateUser(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersService.deleteUser(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'stats'] }),
      ]);
    },
  });
};

export const useAssignUserRoles = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, roleIds }: { id: string; roleIds: string[] }) =>
      usersService.assignUserRoles(id, roleIds),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'stats'] }),
      ]);
    },
  });
};

export const useRemoveUserRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, roleId }: { id: string; roleId: string }) =>
      usersService.removeUserRole(id, roleId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['overview', 'stats'] }),
      ]);
    },
  });
};
