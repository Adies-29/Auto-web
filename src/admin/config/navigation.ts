import {
  Analytics01Icon,
  BookUploadIcon,
  Car02Icon,
  Comment01Icon,
  DashboardSquare02Icon,
  Settings01Icon,
  ShieldKeyIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import {
  hasAnyPermission,
  type AuthUser,
} from '../services/authService';

// false = proteksi aktif (wajib login & permission); true = bypass hanya saat development.
export const DISABLE_AUTH = false;
export const ALLOW_DEV_AUTH_BYPASS = DISABLE_AUTH && import.meta.env.DEV;

export type AdminNavItem = {
  label: string;
  url: string;
  icon: typeof DashboardSquare02Icon;
  requiredAny?: readonly string[];
  showPendingCatalogBadge?: boolean;
};

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    label: 'Overview',
    url: '/admin',
    icon: DashboardSquare02Icon,
    requiredAny: ['admin.view'],
  },
  {
    label: 'Analytics',
    url: '/admin/analytics',
    icon: Analytics01Icon,
    requiredAny: ['admin.view'],
  },
  {
    label: 'Ulasan',
    url: '/admin/reviews',
    icon: Comment01Icon,
    requiredAny: ['admin.view'],
  },
  {
    label: 'Pengguna',
    url: '/admin/users',
    icon: UserGroupIcon,
    requiredAny: ['user.view'],
  },
  {
    label: 'Role & Izin',
    url: '/admin/roles',
    icon: ShieldKeyIcon,
    requiredAny: ['role.view'],
  },
  {
    label: 'Knowledge',
    url: '/admin/knowledge',
    icon: BookUploadIcon,
    requiredAny: ['knowledge.view'],
  },
  {
    label: 'Katalog Kendaraan',
    url: '/admin/vehicle-catalog',
    icon: Car02Icon,
    requiredAny: ['vehicle_catalog.view', 'vehicle_catalog.manage'],
    showPendingCatalogBadge: true,
  },
  {
    label: 'Settings',
    url: '/admin/settings',
    icon: Settings01Icon,
  },
];

export function canAccessNavItem(
  user: AuthUser | null | undefined,
  item: AdminNavItem,
  allowDevBypass = ALLOW_DEV_AUTH_BYPASS,
): boolean {
  if (allowDevBypass) return true;
  if (!item.requiredAny || item.requiredAny.length === 0) return true;
  if (!user) return false;
  return hasAnyPermission(user.permissions, item.requiredAny);
}

export function getAllowedNavItems(
  user: AuthUser | null | undefined,
  allowDevBypass = ALLOW_DEV_AUTH_BYPASS,
): AdminNavItem[] {
  return ADMIN_NAV_ITEMS.filter((item) =>
    canAccessNavItem(user, item, allowDevBypass),
  );
}

export function getFirstAllowedAdminRoute(
  user: AuthUser | null | undefined,
  allowDevBypass = ALLOW_DEV_AUTH_BYPASS,
): string {
  const first = getAllowedNavItems(user, allowDevBypass)[0];
  return first?.url ?? '/admin/settings';
}
