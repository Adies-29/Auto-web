import { api } from './api';

export type UserRole = 'ADMIN' | 'DRIVER';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'ADMIN';
  isActive: boolean;
  createdAt: string;
};

export type CreateAdminInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export const getUsers = (params?: {
  role?: UserRole;
  search?: string;
}) =>
  api.get<User[]>('/users', { params }).then((res) => res.data);

function isAdminAccount(value: unknown): value is AdminAccount {
  if (typeof value !== 'object' || value === null) return false;

  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'phone' in value &&
    typeof value.phone === 'string' &&
    'role' in value &&
    value.role === 'ADMIN' &&
    'isActive' in value &&
    typeof value.isActive === 'boolean' &&
    'createdAt' in value &&
    typeof value.createdAt === 'string'
  );
}

export const getAdminAccounts = async (): Promise<AdminAccount[]> => {
  const { data } = await api.get<unknown>('/users', {
    params: { role: 'ADMIN' },
  });

  if (!Array.isArray(data) || !data.every(isAdminAccount)) {
    throw new Error('Respons GET /users?role=ADMIN tidak sesuai format admin.');
  }

  return data;
};

export const createAdminAccount = (input: CreateAdminInput) =>
  api.post('/users', { ...input, role: 'ADMIN', isActive: true });

export const setAdminAccountStatus = (
  id: string,
  isActive: boolean,
) =>
  api.patch(`/users/${encodeURIComponent(id)}`, { isActive });
