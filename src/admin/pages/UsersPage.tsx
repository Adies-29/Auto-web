import { useMemo, useState } from 'react';
import {
  Add01Icon,
  UserBlock01Icon,
  UserCheck01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import ConfirmUserActionDialog, {
  type PendingUserAction,
} from '../components/ConfirmUserActionDialog';
import PermissionGate from '../components/PermissionGate';
import UserFormDialog from '../components/UserFormDialog';
import UserRolesDialog from '../components/UserRolesDialog';
import UsersTable from '../components/UsersTable';
import { ALLOW_DEV_AUTH_BYPASS } from '../config/navigation';
import { useRoles } from '../hooks/useRoles';
import { useDeleteUser, useUpdateUser, useUsers } from '../hooks/useUsers';
import { hasPermission, useCurrentAdmin } from '../services/authService';
import type { User } from '../services/usersService';
import { getApiErrorMessage } from '../utils/error';

export default function UsersPage() {
  const { data: currentAdmin } = useCurrentAdmin();
  const permissions = currentAdmin?.permissions;

  const canViewRoles =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'role.view');
  const canEditUsers =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'user.edit');
  const canManageUsers =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'user.manage');
  const canDeleteUsers =
    ALLOW_DEV_AUTH_BYPASS || hasPermission(permissions, 'user.delete');

  const usersQuery = useUsers();
  const rolesQuery = useRoles(canViewRoles);
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();

  // Sibling dialog states (never nested inside another @base-ui DialogContent)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [rolesTargetUser, setRolesTargetUser] = useState<User | null>(null);
  const [confirmAction, setConfirmAction] = useState<PendingUserAction>(null);

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const availableRoles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);

  const roleOptions = useMemo(() => {
    const names = new Set<string>();
    if (canViewRoles) {
      for (const role of availableRoles) names.add(role.name);
    }
    for (const user of users) {
      for (const roleName of user.roles ?? []) names.add(roleName);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [canViewRoles, availableRoles, users]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive !== false).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [users]);

  const openCreateUser = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const openEditUser = (user: User) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleActivate = async (user: User) => {
    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        input: { isActive: true },
      });
      toast.success(`Akun "${user.name}" berhasil diaktifkan.`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mengaktifkan pengguna.'));
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    try {
      if (confirmAction.type === 'deactivate') {
        await updateUserMutation.mutateAsync({
          id: confirmAction.user.id,
          input: { isActive: false },
        });
        toast.success(`Akun "${confirmAction.user.name}" dinonaktifkan.`);
      } else {
        await deleteUserMutation.mutateAsync(confirmAction.user.id);
        toast.success(`Pengguna "${confirmAction.user.name}" dihapus.`);
      }
      setConfirmAction(null);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          confirmAction.type === 'delete'
            ? 'Gagal menghapus pengguna.'
            : 'Gagal menonaktifkan pengguna.',
        ),
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Pengguna</h1>
          <p className="text-sm text-muted-foreground">
            Kelola seluruh akun pengguna, status aktif, dan penetapan multi-role
            RBAC.
          </p>
        </div>
        <PermissionGate require="user.manage">
          <Button onClick={openCreateUser}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            Tambah Pengguna
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <HugeiconsIcon
                icon={UserGroupIcon}
                strokeWidth={2}
                className="size-3.5"
              />
              Total Pengguna
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {usersQuery.isLoading ? '—' : stats.total}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Seluruh akun terdaftar di sistem
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <HugeiconsIcon
                icon={UserCheck01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              Aktif
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {usersQuery.isLoading ? '—' : stats.active}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Dapat masuk sesuai hak akses
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <HugeiconsIcon
                icon={UserBlock01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              Nonaktif
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {usersQuery.isLoading ? '—' : stats.inactive}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Akses & sesi dicabut
          </CardContent>
        </Card>
      </div>

      <UsersTable
        users={users}
        roleOptions={roleOptions}
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        errorMessage={
          usersQuery.isError
            ? getApiErrorMessage(
                usersQuery.error,
                'Gagal memuat daftar pengguna.',
              )
            : undefined
        }
        currentUserId={currentAdmin?.id}
        canEdit={canEditUsers}
        canManage={canManageUsers}
        canDelete={canDeleteUsers}
        isStatusMutating={
          updateUserMutation.isPending || deleteUserMutation.isPending
        }
        onRetry={() => usersQuery.refetch()}
        onEdit={openEditUser}
        onManageRoles={setRolesTargetUser}
        onRequestDeactivate={(user) =>
          setConfirmAction({ type: 'deactivate', user })
        }
        onActivate={handleActivate}
        onRequestDelete={(user) => setConfirmAction({ type: 'delete', user })}
      />

      {/* Sibling Dialog 1: Tambah / Edit Pengguna */}
      <UserFormDialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingUser(null);
        }}
        initialUser={editingUser}
        availableRoles={availableRoles}
        canViewRoles={canViewRoles}
        canManageUsers={canManageUsers}
        currentUserId={currentAdmin?.id}
      />

      {/* Sibling Dialog 2: Kelola Multi-Role RBAC */}
      <UserRolesDialog
        user={rolesTargetUser}
        open={rolesTargetUser !== null}
        onOpenChange={(open) => {
          if (!open) setRolesTargetUser(null);
        }}
        availableRoles={availableRoles}
        canViewRoles={canViewRoles}
        currentUserId={currentAdmin?.id}
      />

      {/* Sibling Dialog 3: Konfirmasi Nonaktifkan / Hapus */}
      <ConfirmUserActionDialog
        action={confirmAction}
        isPending={updateUserMutation.isPending || deleteUserMutation.isPending}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
