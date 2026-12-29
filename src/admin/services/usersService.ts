import { api } from './api';

export type UserRole = 'ADMIN' | 'DRIVER';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  roles?: string[];
  permissions?: string[];
  emailVerified?: boolean;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    vehicles: number;
  };
};

export type GetUsersParams = {
  role?: UserRole;
  roleName?: string;
  isActive?: boolean;
  search?: string;
};

export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  roleIds?: string[];
  isActive?: boolean;
};

export type UpdateUserInput = {
  name?: string;
  phone?: string;
  isActive?: boolean;
};

export type UserRoleItem = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

export type UserRolesResponse = {
  userId: string;
  email: string;
  name: string;
  primaryRole: UserRole;
  isActive: boolean;
  roles: UserRoleItem[];
};

export const getUsers = (params?: GetUsersParams) =>
  api.get<User[]>('/users', { params }).then((res) => res.data);

export const getUserById = (id: string) =>
  api.get<User>(`/users/${encodeURIComponent(id)}`).then((res) => res.data);

export const createUser = (input: CreateUserInput) =>
  api.post<User>('/users', input).then((res) => res.data);

export const updateUser = (id: string, input: UpdateUserInput) =>
  api
    .patch<User>(`/users/${encodeURIComponent(id)}`, input)
    .then((res) => res.data);

export const deleteUser = (id: string) =>
  api
    .delete<{ deleted: boolean; id: string }>(`/users/${encodeURIComponent(id)}`)
    .then((res) => res.data);

export const getUserRoles = (id: string) =>
  api
    .get<UserRolesResponse>(`/users/${encodeURIComponent(id)}/roles`)
    .then((res) => res.data);

export const assignUserRoles = (id: string, roleIds: string[]) =>
  api
    .post<UserRolesResponse>(`/users/${encodeURIComponent(id)}/roles`, {
      roleIds,
    })
    .then((res) => res.data);

export const removeUserRole = (id: string, roleId: string) =>
  api
    .delete<{
      removed: boolean;
      userId: string;
      roleId: string;
      primaryRole: UserRole;
    }>(
      `/users/${encodeURIComponent(id)}/roles/${encodeURIComponent(roleId)}`,
    )
    .then((res) => res.data);
