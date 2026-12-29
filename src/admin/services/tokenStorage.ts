export const ACCESS_TOKEN_STORAGE_KEY = 'accessToken';
export const REFRESH_TOKEN_STORAGE_KEY = 'refreshToken';
export const ADMIN_USER_STORAGE_KEY = 'adminUser';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'ADMIN' | 'DRIVER';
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

export type AuthSession = {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
};

export function parseStoredAdminUser(raw: string | null): AuthUser | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && 'id' in parsed) {
      return parsed as AuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  try {
    const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    return token && token.length > 0 ? token : null;
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    const token = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    return token && token.length > 0 ? token : null;
  } catch {
    return null;
  }
}

export function getStoredAdminUser(): AuthUser | null {
  try {
    return parseStoredAdminUser(localStorage.getItem(ADMIN_USER_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function setStoredAdminUser(user: AuthUser | null): void {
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

export function setAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, session.accessToken);
    if (session.refreshToken && session.refreshToken.length > 0) {
      localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, session.refreshToken);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    }
    localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(session.user));
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
