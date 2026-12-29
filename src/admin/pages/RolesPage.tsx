import { useMemo, useState } from 'react';
import {
  Add01Icon,
  Alert02Icon,
  Delete01Icon,
  Edit02Icon,
  Search01Icon,
  ShieldKeyIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import DeleteRoleDialog from '../components/DeleteRoleDialog';
import PermissionGate from '../components/PermissionGate';
import RoleFormDialog from '../components/RoleFormDialog';
import { ALLOW_DEV_AUTH_BYPASS } from '../config/navigation';
import {
  ADMIN_ANTI_LOCKOUT_CORE,
  CORE_ROLE_NAMES,
  getModuleLabel,
  sortModuleKeys,
} from '../constants/rbac';
import { usePermissions } from '../hooks/usePermissions';
import {
  useDeleteRole,
  useReplaceRolePermissions,
  useRoles,
} from '../hooks/useRoles';
import { hasPermission, useCurrentAdmin } from '../services/authService';
import type { PermissionItem } from '../services/permissionsService';
import type { RbacRole } from '../services/rolesService';
import { getApiErrorMessage } from '../utils/error';

type RolePermissionsMatrixProps = {
  role: RbacRole;
  allPermissions: PermissionItem[];
  canManageRoles: boolean;
  onEditRole: () => void;
  onDeleteRole: () => void;
};

function RolePermissionsMatrix({
  role,
  allPermissions,
  canManageRoles,
  onEditRole,
  onDeleteRole,
}: RolePermissionsMatrixProps) {
  const replaceMutation = useReplaceRolePermissions();
  const isCoreRole = CORE_ROLE_NAMES.has(role.name);
  const isAdminCore = role.name === 'admin';

  const initialIds = useMemo(
    () => (role.permissions ?? []).map((perm) => perm.id),
    [role.permissions],
  );
  const initialIdSet = useMemo(() => new Set(initialIds), [initialIds]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [permSearch, setPermSearch] = useState('');

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const permNameById = useMemo(
    () => new Map(allPermissions.map((perm) => [perm.id, perm.name])),
    [allPermissions],
  );

  const groupedModules = useMemo(() => {
    const keyword = permSearch.trim().toLowerCase();
    const groups = new Map<string, PermissionItem[]>();

    for (const perm of allPermissions) {
      if (keyword) {
        const hay = `${perm.name} ${perm.module} ${getModuleLabel(perm.module)} ${perm.description ?? ''}`.toLowerCase();
        if (!hay.includes(keyword)) continue;
      }
      const list = groups.get(perm.module) ?? [];
      list.push(perm);
      groups.set(perm.module, list);
    }

    return sortModuleKeys(groups.keys()).map((moduleKey) => ({
      moduleKey,
      label: getModuleLabel(moduleKey),
      permissions: groups.get(moduleKey) ?? [],
    }));
  }, [allPermissions, permSearch]);

  const wouldViolateAdminLockout = (candidateSet: Set<string>): boolean => {
    if (!isAdminCore) return false;
    const names = new Set<string>();
    for (const id of candidateSet) {
      const name = permNameById.get(id);
      if (name) names.add(name);
    }
    const hasAllManage = names.has('all.manage');
    const hasCoreTriple = ADMIN_ANTI_LOCKOUT_CORE.every((req) => names.has(req));
    return !hasAllManage && !hasCoreTriple;
  };

  const isLockedAntiLockout = (perm: PermissionItem): boolean => {
    if (!isAdminCore || !selectedIdSet.has(perm.id)) return false;
    const next = new Set(selectedIdSet);
    next.delete(perm.id);
    return wouldViolateAdminLockout(next);
  };

  const diffCount = useMemo(() => {
    let changes = 0;
    for (const id of selectedIdSet) {
      if (!initialIdSet.has(id)) changes += 1;
    }
    for (const id of initialIdSet) {
      if (!selectedIdSet.has(id)) changes += 1;
    }
    return changes;
  }, [selectedIdSet, initialIdSet]);

  const togglePermission = (perm: PermissionItem) => {
    if (!canManageRoles || replaceMutation.isPending) return;
    if (selectedIdSet.has(perm.id)) {
      if (isLockedAntiLockout(perm)) {
        toast.error(
          "Role inti 'admin' wajib mempertahankan 'all.manage' atau minimal 'role.manage', 'user.manage', dan 'permission.view'.",
        );
        return;
      }
      setSelectedIds((prev) => prev.filter((id) => id !== perm.id));
    } else {
      setSelectedIds((prev) => [...prev, perm.id]);
    }
  };

  const toggleModuleAll = (modulePerms: PermissionItem[]) => {
    if (!canManageRoles || replaceMutation.isPending) return;
    const allChecked = modulePerms.every((perm) => selectedIdSet.has(perm.id));

    if (allChecked) {
      const next = new Set(selectedIdSet);
      let blockedCount = 0;
      for (const perm of modulePerms) {
        if (!next.has(perm.id)) continue;
        next.delete(perm.id);
        if (wouldViolateAdminLockout(next)) {
          next.add(perm.id);
          blockedCount += 1;
        }
      }
      setSelectedIds(Array.from(next));
      if (blockedCount > 0) {
        toast.info(
          'Sebagian izin inti admin tetap dipertahankan untuk mencegah lockout.',
        );
      }
    } else {
      const next = new Set(selectedIdSet);
      for (const perm of modulePerms) {
        next.add(perm.id);
      }
      setSelectedIds(Array.from(next));
    }
  };

  const handleSave = async () => {
    try {
      await replaceMutation.mutateAsync({
        id: role.id,
        permissionIds: selectedIds,
      });
      toast.success(`Izin untuk role "${role.name}" berhasil disimpan.`);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Gagal menyimpan perubahan izin role.'),
      );
    }
  };

  const hasAdminWarning = isAdminCore && wouldViolateAdminLockout(selectedIdSet);

  return (
    <Card className="lg:col-span-8">
      <CardHeader className="border-b">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="font-mono text-base">{role.name}</CardTitle>
              {isCoreRole && <Badge variant="outline">Inti</Badge>}
              <Badge
                className={
                  role.isActive
                    ? 'bg-emerald-600/10 text-emerald-700'
                    : 'bg-muted text-muted-foreground'
                }
              >
                {role.isActive ? 'Aktif' : 'Nonaktif'}
              </Badge>
              {!canManageRoles && (
                <Badge variant="secondary">Mode Lihat Saja</Badge>
              )}
            </div>
            <CardDescription className="mt-1">
              {role.description || 'Belum ada deskripsi untuk role ini.'}
            </CardDescription>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {role._count?.userRoles ?? 0} pengguna · {selectedIds.length} dari{' '}
              {allPermissions.length} izin dipilih
            </p>
          </div>

          <PermissionGate require="role.manage">
            <div className="flex shrink-0 items-center gap-1.5">
              <Button size="sm" variant="outline" onClick={onEditRole}>
                <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
                Edit Role
              </Button>
              {!isCoreRole && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={onDeleteRole}
                >
                  <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                  Hapus
                </Button>
              )}
            </div>
          </PermissionGate>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-72">
            <HugeiconsIcon
              icon={Search01Icon}
              strokeWidth={2}
              className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={permSearch}
              onChange={(e) => setPermSearch(e.target.value)}
              placeholder="Cari izin atau modul..."
              aria-label="Cari izin"
              className="pl-8"
            />
          </div>
          {isAdminCore && canManageRoles && (
            <div className="flex items-center gap-1.5 text-xs text-amber-700">
              <HugeiconsIcon
                icon={Alert02Icon}
                strokeWidth={2}
                className="size-3.5 shrink-0"
              />
              <span>
                Izin inti <code className="font-mono">all.manage</code> /
                manajemen utama dikunci anti-lockout.
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {groupedModules.length === 0 ? (
          <div className="rounded-md border border-dashed py-8 text-center text-xs text-muted-foreground">
            Tidak ada permission yang cocok dengan pencarian.
          </div>
        ) : (
          groupedModules.map((group) => {
            const selectedInGroup = group.permissions.filter((perm) =>
              selectedIdSet.has(perm.id),
            ).length;
            const allChecked =
              group.permissions.length > 0 &&
              selectedInGroup === group.permissions.length;

            return (
              <div
                key={group.moduleKey}
                className="overflow-hidden rounded-lg border"
              >
                <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {group.label}
                    </span>
                    <span className="font-mono text-[0.625rem] text-muted-foreground">
                      {group.moduleKey}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-[0.625rem] text-muted-foreground tabular-nums">
                      {selectedInGroup}/{group.permissions.length}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        disabled={!canManageRoles || replaceMutation.isPending}
                        onChange={() => toggleModuleAll(group.permissions)}
                        className="size-3.5 accent-primary disabled:opacity-50"
                      />
                      <span className="text-muted-foreground">Pilih Semua</span>
                    </label>
                  </div>
                </div>

                <div className="grid divide-y sm:grid-cols-2 sm:divide-y-0">
                  {group.permissions.map((perm) => {
                    const checked = selectedIdSet.has(perm.id);
                    const locked = isLockedAntiLockout(perm);
                    const isOwn = perm.name.endsWith('.own');

                    return (
                      <label
                        key={perm.id}
                        className="flex items-start gap-2.5 border-b px-3 py-2.5 text-xs transition-colors last:border-b-0 hover:bg-muted/30 sm:odd:border-r"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={
                            !canManageRoles ||
                            locked ||
                            replaceMutation.isPending
                          }
                          onChange={() => togglePermission(perm)}
                          className="mt-0.5 size-3.5 shrink-0 accent-primary disabled:opacity-50"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <code className="font-mono text-[0.7rem] font-medium text-foreground">
                              {perm.name}
                            </code>
                            {isOwn && (
                              <Badge variant="outline">Milik Sendiri</Badge>
                            )}
                            {locked && (
                              <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-300">
                                Terkunci
                              </Badge>
                            )}
                          </span>
                          {perm.description && (
                            <span className="mt-0.5 block text-muted-foreground">
                              {perm.description}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}

        {canManageRoles && (
          <div className="sticky bottom-0 flex flex-col gap-2 rounded-lg border bg-card px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-muted-foreground tabular-nums">
              {hasAdminWarning ? (
                <span className="text-destructive">
                  Kombinasi izin melanggar proteksi anti-lockout role admin.
                </span>
              ) : diffCount > 0 ? (
                <span>
                  <strong className="text-foreground">{diffCount}</strong>{' '}
                  perubahan belum disimpan
                </span>
              ) : (
                <span>Seluruh izin tersinkron dengan server.</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={diffCount === 0 || replaceMutation.isPending}
                onClick={() => setSelectedIds(initialIds)}
              >
                Reset
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={
                  diffCount === 0 ||
                  hasAdminWarning ||
                  replaceMutation.isPending
                }
                onClick={handleSave}
              >
                {replaceMutation.isPending
                  ? 'Menyimpan...'
                  : 'Simpan Perubahan'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function RolesPage() {
  const { data: currentAdmin } = useCurrentAdmin();
  const permissions = currentAdmin?.permissions;

  const canManageRoles =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'role.manage');
  const canViewPermissions =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'permission.view');

  const rolesQuery = useRoles();
  const permissionsQuery = usePermissions(undefined, canViewPermissions);
  const deleteRoleMutation = useDeleteRole();

  const [roleSearch, setRoleSearch] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  // Sibling dialog states (never nested inside another @base-ui DialogContent)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RbacRole | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<RbacRole | null>(null);

  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const allPermissions = useMemo(
    () => permissionsQuery.data ?? [],
    [permissionsQuery.data],
  );

  const filteredRoles = useMemo(() => {
    const keyword = roleSearch.trim().toLowerCase();
    if (!keyword) return roles;
    return roles.filter(
      (role) =>
        role.name.toLowerCase().includes(keyword) ||
        (role.description ?? '').toLowerCase().includes(keyword),
    );
  }, [roles, roleSearch]);

  const activeRole = useMemo(() => {
    if (roles.length === 0) return null;
    if (selectedRoleId) {
      const found = roles.find((role) => role.id === selectedRoleId);
      if (found) return found;
    }
    return roles.find((role) => role.name === 'admin') ?? roles[0];
  }, [roles, selectedRoleId]);

  const serverPermSignature = useMemo(
    () =>
      (activeRole?.permissions ?? [])
        .map((perm) => perm.id)
        .sort()
        .join(','),
    [activeRole],
  );

  const handleConfirmDelete = async () => {
    if (!roleToDelete) return;
    try {
      await deleteRoleMutation.mutateAsync(roleToDelete.id);
      toast.success(`Role "${roleToDelete.name}" berhasil dihapus.`);
      if (selectedRoleId === roleToDelete.id) {
        setSelectedRoleId(null);
      }
      setRoleToDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal menghapus role.'));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Role & Izin</h1>
          <p className="text-sm text-muted-foreground">
            Kelola role RBAC dan matriks hak akses modul di seluruh platform
            AUTO.
          </p>
        </div>
        <PermissionGate require="role.manage">
          <Button
            onClick={() => {
              setEditingRole(null);
              setIsFormOpen(true);
            }}
          >
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            Role Baru
          </Button>
        </PermissionGate>
      </div>

      {rolesQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-4" />
          <Skeleton className="h-96 lg:col-span-8" />
        </div>
      ) : rolesQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              {getApiErrorMessage(
                rolesQuery.error,
                'Gagal memuat daftar role.',
              )}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => rolesQuery.refetch()}
            >
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Panel Kiri: Daftar Role */}
          <Card className="h-fit lg:col-span-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={ShieldKeyIcon}
                  strokeWidth={2}
                  className="size-4"
                />
                Daftar Role
                <Badge variant="secondary" className="tabular-nums">
                  {roles.length}
                </Badge>
              </CardTitle>
              <div className="relative mt-2">
                <HugeiconsIcon
                  icon={Search01Icon}
                  strokeWidth={2}
                  className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder="Cari role..."
                  aria-label="Cari role"
                  className="pl-8"
                />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-1.5">
              {filteredRoles.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Tidak ada role yang cocok.
                </p>
              ) : (
                filteredRoles.map((role) => {
                  const isSelected = activeRole?.id === role.id;
                  const isCore = CORE_ROLE_NAMES.has(role.name);

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRoleId(role.id)}
                      className={
                        isSelected
                          ? 'flex w-full flex-col gap-1 rounded-lg border border-foreground/20 bg-muted px-3 py-2.5 text-left transition-colors'
                          : 'flex w-full flex-col gap-1 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-muted/50'
                      }
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-medium text-foreground">
                          {role.name}
                        </span>
                        {isCore && <Badge variant="outline">Inti</Badge>}
                        {!role.isActive && (
                          <Badge className="bg-muted text-muted-foreground">
                            Nonaktif
                          </Badge>
                        )}
                      </div>
                      {role.description && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {role.description}
                        </p>
                      )}
                      <p className="text-[0.625rem] text-muted-foreground tabular-nums">
                        {role._count?.userRoles ?? 0} user ·{' '}
                        {role._count?.rolePermissions ??
                          role.permissions?.length ??
                          0}{' '}
                        izin
                      </p>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Panel Kanan: Detail Role & Matriks Permission */}
          {!activeRole ? (
            <Card className="lg:col-span-8">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                Pilih salah satu role di sebelah kiri untuk melihat detail izin.
              </CardContent>
            </Card>
          ) : !canViewPermissions ? (
            <Card className="lg:col-span-8">
              <CardHeader className="border-b">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="font-mono text-base">
                        {activeRole.name}
                      </CardTitle>
                      {CORE_ROLE_NAMES.has(activeRole.name) && (
                        <Badge variant="outline">Inti</Badge>
                      )}
                      <Badge variant="secondary">Mode Lihat Saja</Badge>
                    </div>
                    <CardDescription className="mt-1">
                      {activeRole.description || 'Belum ada deskripsi.'}
                    </CardDescription>
                  </div>
                  <PermissionGate require="role.manage">
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingRole(activeRole);
                          setIsFormOpen(true);
                        }}
                      >
                        <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
                        Edit Role
                      </Button>
                      {!CORE_ROLE_NAMES.has(activeRole.name) && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setRoleToDelete(activeRole)}
                        >
                          <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                          Hapus
                        </Button>
                      )}
                    </div>
                  </PermissionGate>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                  Izin <code className="font-mono">permission.view</code>{' '}
                  dibutuhkan untuk melihat katalog lengkap dan menyunting
                  matriks permission.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(activeRole.permissions ?? []).length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Belum ada permission pada role ini.
                    </span>
                  ) : (
                    (activeRole.permissions ?? []).map((perm) => (
                      <Badge
                        key={perm.id}
                        variant="outline"
                        className="font-mono"
                      >
                        {perm.name}
                      </Badge>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          ) : permissionsQuery.isLoading ? (
            <Skeleton className="h-96 lg:col-span-8" />
          ) : permissionsQuery.isError ? (
            <Card className="lg:col-span-8">
              <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <span>
                  {getApiErrorMessage(
                    permissionsQuery.error,
                    'Gagal memuat katalog permission.',
                  )}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => permissionsQuery.refetch()}
                >
                  Coba lagi
                </Button>
              </CardContent>
            </Card>
          ) : (
            <RolePermissionsMatrix
              key={`${activeRole.id}-${serverPermSignature}`}
              role={activeRole}
              allPermissions={allPermissions}
              canManageRoles={canManageRoles}
              onEditRole={() => {
                setEditingRole(activeRole);
                setIsFormOpen(true);
              }}
              onDeleteRole={() => setRoleToDelete(activeRole)}
            />
          )}
        </div>
      )}

      {/* Sibling Dialog 1: Buat / Edit Role */}
      <RoleFormDialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingRole(null);
        }}
        initialRole={editingRole}
        onSaved={(saved) => setSelectedRoleId(saved.id)}
      />

      {/* Sibling Dialog 2: Konfirmasi Hapus Role */}
      <DeleteRoleDialog
        role={roleToDelete}
        isPending={deleteRoleMutation.isPending}
        onClose={() => setRoleToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
