export const CORE_ROLE_NAMES = new Set(['admin', 'driver']);

export const RBAC_MODULE_LABELS: Record<string, string> = {
  vehicle: 'Kendaraan',
  vehicle_catalog: 'Katalog Kendaraan',
  telemetry: 'Telemetri OBD',
  diagnostic: 'Diagnostik & Alert',
  maintenance: 'Perawatan',
  admin: 'Dashboard Admin',
  knowledge: 'Knowledge Base',
  user: 'Pengguna',
  role: 'Role',
  permission: 'Katalog Izin',
  all: 'Super Akses',
};

export const RBAC_MODULE_ORDER = [
  'admin',
  'vehicle',
  'vehicle_catalog',
  'telemetry',
  'diagnostic',
  'maintenance',
  'knowledge',
  'user',
  'role',
  'permission',
  'all',
] as const;

export function getModuleLabel(moduleKey: string): string {
  return RBAC_MODULE_LABELS[moduleKey] ?? moduleKey;
}

export function sortModuleKeys(keys: Iterable<string>): string[] {
  const orderMap = new Map<string, number>(
    RBAC_MODULE_ORDER.map((key, index) => [key, index]),
  );
  return Array.from(keys).sort((a, b) => {
    const rankA = orderMap.get(a) ?? 999;
    const rankB = orderMap.get(b) ?? 999;
    if (rankA !== rankB) return rankA - rankB;
    return a.localeCompare(b);
  });
}

export const ROLE_SLUG_REGEX = /^[a-z][a-z0-9_-]*$/;

export const ADMIN_ANTI_LOCKOUT_CORE = [
  'role.manage',
  'user.manage',
  'permission.view',
] as const;
