import { api } from './api';

export type PermissionSummary = {
  id: string;
  name: string;
  module: string;
  description?: string | null;
};

export type RbacRole = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    userRoles: number;
    rolePermissions: number;
  };
  permissions?: PermissionSummary[];
};

export type CreateRoleInput = {
  name: string;
  description?: string;
  isActive?: boolean;
};

export type UpdateRoleInput = Partial<CreateRoleInput>;

export type RoleUserItem = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  isActive: boolean;
};

export type RoleUsersResponse = {
  roleId: string;
  name: string;
  isActive: boolean;
  users: RoleUserItem[];
};

export const getRoles = () =>
  api.get<RbacRole[]>('/roles').then((res) => res.data);

export const getRoleById = (id: string) =>
  api.get<RbacRole>(`/roles/${encodeURIComponent(id)}`).then((res) => res.data);

export const createRole = (input: CreateRoleInput) =>
  api.post<RbacRole>('/roles', input).then((res) => res.data);

export const updateRole = (id: string, input: UpdateRoleInput) =>
  api
    .patch<RbacRole>(`/roles/${encodeURIComponent(id)}`, input)
    .then((res) => res.data);

export const deleteRole = (id: string) =>
  api
    .delete<{ deleted: boolean; id: string }>(`/roles/${encodeURIComponent(id)}`)
    .then((res) => res.data);

export const replaceRolePermissions = (id: string, permissionIds: string[]) =>
  api
    .put<RbacRole>(`/roles/${encodeURIComponent(id)}/permissions`, {
      permissionIds,
    })
    .then((res) => res.data);

export const getRoleUsers = (id: string) =>
  api
    .get<RoleUsersResponse>(`/roles/${encodeURIComponent(id)}/users`)
    .then((res) => res.data);
