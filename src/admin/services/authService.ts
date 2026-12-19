import { api } from './api';
import { useMutation, useQuery } from '@tanstack/react-query';

export const ADMIN_USER_STORAGE_KEY = 'adminUser';

export type LoginRequest = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'DRIVER';
  roles?: string[];
  permissions?: string[];
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
};

export function getStoredAdminUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && 'id' in parsed) {
      return parsed as AuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredAdminUser(user: AuthUser | null) {
  try {
    if (user) {
      localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasPermission(
  permissions: readonly string[] | undefined,
  requiredPermission: string,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  const [moduleName] = requiredPermission.split('.');
  return permissions.some(
    (perm) =>
      perm === requiredPermission ||
      perm === '*.*' ||
      perm === 'all.manage' ||
      (moduleName ? perm === `${moduleName}.manage` || perm === `${moduleName}.*` : false),
  );
}

export function canManageVehicleCatalog(
  user: AuthUser | null,
  allowDevBypass = false,
): boolean {
  const token = localStorage.getItem('accessToken');
  if (!token && allowDevBypass) {
    return true;
  }
  if (!user) {
    // Token exists before /auth/me hydrates
    return Boolean(token);
  }
  if (Array.isArray(user.permissions)) {
    return hasPermission(user.permissions, 'vehicle_catalog.manage');
  }
  return user.role === 'ADMIN' || Boolean(user.roles?.includes('admin'));
}

export const getCurrentUser = async (): Promise<AuthUser> => {
  const res = await api.get<AuthUser>('/auth/me');
  setStoredAdminUser(res.data);
  return res.data;
};

export const useCurrentAdmin = () => {
  const hasToken = Boolean(localStorage.getItem('accessToken'));
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentUser,
    enabled: hasToken,
    initialData: () => getStoredAdminUser() ?? undefined,
    retry: false,
  });
};

export const login = async (payload: LoginRequest): Promise<LoginResponse> => {
  const res = await api.post<LoginResponse>('/auth/login', payload);
  if (res.data.user.role !== 'ADMIN') {
    throw new Error('Akun ini bukan akun admin.');
  }
  return res.data;
};

export const useLogin = () => {
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      setStoredAdminUser(data.user);
      window.location.href = '/admin';
    },
  });

  return mutation;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  setStoredAdminUser(null);
  window.location.href = '/';
};
