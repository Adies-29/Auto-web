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

export const getUsers = (params?: {
  role?: UserRole;
  search?: string;
}) =>
  api.get<User[]>('/users', { params }).then((res) => res.data);
