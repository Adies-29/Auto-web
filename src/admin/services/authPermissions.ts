import type { AuthUser } from './tokenStorage';

export const ADMIN_PANEL_ENTRY_PERMISSIONS = [
  'admin.view',
  'knowledge.view',
  'vehicle_catalog.manage',
  'user.view',
  'role.view',
  'permission.view',
] as const;

/**
 * Checks whether `permissions` grants `requiredPermission`, matching backend wildcard rules
 * (`*.*`, `all.manage`, `<module>.*`, `<module>.manage`, and broad `<module>.<action>` satisfying `.own`).
 * Note: `<module>.<action>.own` intentionally does NOT satisfy unscoped `<module>.<action>` in UI checks.
 */
export function hasPermission(
  permissions: readonly string[] | undefined,
  requiredPermission: string,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  const parts = requiredPermission.split('.');
  const moduleName = parts[0];
  const isOwnCheck = parts.length === 3 && parts[2] === 'own';
  const broadPermission = isOwnCheck ? `${parts[0]}.${parts[1]}` : null;

  return permissions.some(
    (perm) =>
      perm === requiredPermission ||
      perm === '*.*' ||
      perm === 'all.manage' ||
      (moduleName
        ? perm === `${moduleName}.manage` || perm === `${moduleName}.*`
        : false) ||
      (broadPermission ? perm === broadPermission : false),
  );
}

export function hasAnyPermission(
  permissions: readonly string[] | undefined,
  requiredList: readonly string[],
): boolean {
  if (requiredList.length === 0) return true;
  return requiredList.some((required) => hasPermission(permissions, required));
}

export function canAccessAdminPanel(
  user: AuthUser | null | undefined,
  allowDevBypass = false,
): boolean {
  if (allowDevBypass) {
    return true;
  }
  if (!user) {
    return false;
  }
  return hasAnyPermission(user.permissions, ADMIN_PANEL_ENTRY_PERMISSIONS);
}

export function canManageVehicleCatalog(
  user: AuthUser | null | undefined,
  allowDevBypass = false,
): boolean {
  if (allowDevBypass) {
    return true;
  }
  if (!user) {
    return false;
  }
  return hasPermission(user.permissions, 'vehicle_catalog.manage');
}
