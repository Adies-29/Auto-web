import { api } from './api';

export type PermissionItem = {
  id: string;
  name: string;
  module: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    rolePermissions: number;
  };
};

export type GetPermissionsParams = {
  module?: string;
  search?: string;
};

export const getPermissions = (params?: GetPermissionsParams) =>
  api
    .get<PermissionItem[]>('/permissions', { params })
    .then((res) => res.data);
