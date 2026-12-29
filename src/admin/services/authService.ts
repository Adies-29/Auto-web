import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { api, rawAuthApi, resetForceLogoutState } from './api';
import {
  ADMIN_PANEL_ENTRY_PERMISSIONS,
  canAccessAdminPanel,
  canManageVehicleCatalog,
  hasAnyPermission,
  hasPermission,
} from './authPermissions';
import {
  ACCESS_TOKEN_STORAGE_KEY,
  ADMIN_USER_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  getStoredAdminUser,
  setAuthSession,
  setStoredAdminUser,
  type AuthSession,
  type AuthUser,
} from './tokenStorage';

export {
  ACCESS_TOKEN_STORAGE_KEY,
  ADMIN_PANEL_ENTRY_PERMISSIONS,
  ADMIN_USER_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
  canAccessAdminPanel,
  canManageVehicleCatalog,
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  getStoredAdminUser,
  hasAnyPermission,
  hasPermission,
  setAuthSession,
  setStoredAdminUser,
};
export type { AuthSession, AuthUser };

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = AuthSession;

export type LogoutAllResult = {
  remoteRevoked: boolean;
  revokedCount?: number;
};

const LOGOUT_REQUEST_TIMEOUT_MS = 3_000;

function redirectToLogin(redirect?: (path: string) => void): void {
  if (redirect) {
    redirect('/admin/login');
    return;
  }
  if (
    typeof window !== 'undefined' &&
    window.location.pathname !== '/admin/login'
  ) {
    window.location.replace('/admin/login');
  }
}

export const getCurrentUser = async (): Promise<AuthUser> => {
  const res = await api.get<AuthUser>('/auth/me');
  setStoredAdminUser(res.data);
  return res.data;
};

export const useCurrentAdmin = () => {
  const hasToken = Boolean(getAccessToken());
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
  if (!canAccessAdminPanel(res.data.user, false)) {
    throw new Error('Akun ini tidak memiliki izin akses panel admin.');
  }
  setAuthSession(res.data);
  resetForceLogoutState();
  return res.data;
};

export const useLogin = () => {
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data.user);
      window.location.replace('/admin');
    },
  });

  return mutation;
};

export const logout = async (
  redirect?: (path: string) => void,
): Promise<void> => {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  if (accessToken && refreshToken) {
    try {
      await rawAuthApi.post(
        '/auth/logout',
        { refreshToken },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          timeout: LOGOUT_REQUEST_TIMEOUT_MS,
        },
      );
    } catch {
      // Abaikan kegagalan jaringan/token expired agar logout lokal selalu berhasil.
    }
  }

  clearAuthSession();
  queryClient.clear();
  redirectToLogin(redirect);
};

export const logoutAllSessions = async (
  redirect?: (path: string) => void,
): Promise<LogoutAllResult> => {
  const accessToken = getAccessToken();
  let remoteRevoked = false;
  let revokedCount: number | undefined;

  if (accessToken) {
    try {
      const { data } = await rawAuthApi.post<{
        loggedOut?: boolean;
        revokedCount?: number;
      }>('/auth/logout-all', undefined, {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: LOGOUT_REQUEST_TIMEOUT_MS,
      });
      remoteRevoked = true;
      if (typeof data?.revokedCount === 'number') {
        revokedCount = data.revokedCount;
      }
    } catch {
      remoteRevoked = false;
    }
  }

  clearAuthSession();
  queryClient.clear();
  redirectToLogin(redirect);
  return { remoteRevoked, revokedCount };
};
