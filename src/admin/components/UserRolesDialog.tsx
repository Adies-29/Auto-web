import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAssignUserRoles, useRemoveUserRole } from '../hooks/useUsers';
import type { RbacRole } from '../services/rolesService';
import type { User } from '../services/usersService';
import { getApiErrorMessage } from '../utils/error';

type UserRolesDialogProps = {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableRoles: RbacRole[];
  canViewRoles: boolean;
  currentUserId?: string;
};

type UserRolesInnerProps = {
  user: User;
  availableRoles: RbacRole[];
  canViewRoles: boolean;
  currentUserId?: string;
  onClose: () => void;
};

function UserRolesInner({
  user,
  availableRoles,
  canViewRoles,
  currentUserId,
  onClose,
}: UserRolesInnerProps) {
  const assignMutation = useAssignUserRoles();
  const removeMutation = useRemoveUserRole();
  const isPending = assignMutation.isPending || removeMutation.isPending;
  const isSelf = user.id === currentUserId;

  const activeRoles = useMemo(
    () => availableRoles.filter((role) => role.isActive),
    [availableRoles],
  );

  const initialRoleIds = useMemo(() => {
    const assignedNames = new Set(user.roles ?? []);
    return activeRoles
      .filter((role) => assignedNames.has(role.name))
      .map((role) => role.id);
  }, [activeRoles, user.roles]);

  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(initialRoleIds);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleRole = (role: RbacRole) => {
    if (isSelf && role.name === 'admin' && selectedRoleIds.includes(role.id)) {
      return;
    }
    setSelectedRoleIds((prev) =>
      prev.includes(role.id)
        ? prev.filter((id) => id !== role.id)
        : [...prev, role.id],
    );
  };

  const toAdd = selectedRoleIds.filter((id) => !initialRoleIds.includes(id));
  const toRemove = initialRoleIds.filter((id) => !selectedRoleIds.includes(id));
  const hasChanges = toAdd.length > 0 || toRemove.length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!canViewRoles || !hasChanges) {
      onClose();
      return;
    }

    try {
      if (toAdd.length > 0) {
        await assignMutation.mutateAsync({ id: user.id, roleIds: toAdd });
      }
      if (toRemove.length > 0) {
        for (const roleId of toRemove) {
          await removeMutation.mutateAsync({ id: user.id, roleId });
        }
      }
      toast.success(`Role untuk "${user.name}" berhasil diperbarui.`);
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Gagal memperbarui role pengguna.',
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Kelola Role Pengguna</DialogTitle>
        <DialogDescription>
          Tetapkan atau cabut multi-role RBAC untuk{' '}
          <span className="font-medium text-foreground">{user.name}</span> (
          {user.email}).
        </DialogDescription>
      </DialogHeader>

      {formError && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {formError}
        </div>
      )}

      {!canViewRoles ? (
        <div className="rounded-md border border-dashed px-3 py-4 text-xs text-muted-foreground">
          Akun Anda tidak memiliki izin{' '}
          <code className="font-mono">role.view</code> untuk memuat katalog
          role. Role saat ini:{' '}
          {user.roles && user.roles.length > 0
            ? user.roles.join(', ')
            : 'Belum ada'}
          .
        </div>
      ) : activeRoles.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Belum ada role aktif yang dapat ditugaskan.
        </p>
      ) : (
        <div className="flex max-h-64 flex-col gap-2 overflow-y-auto rounded-md border p-3">
          {activeRoles.map((role) => {
            const checked = selectedRoleIds.includes(role.id);
            const lockedSelfAdmin = isSelf && role.name === 'admin' && checked;

            return (
              <label
                key={role.id}
                className="flex items-start gap-2.5 text-xs"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={lockedSelfAdmin || isPending}
                  onChange={() => toggleRole(role)}
                  className="mt-0.5 size-3.5 accent-primary disabled:opacity-50"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-medium">{role.name}</span>
                    {(role.name === 'admin' || role.name === 'driver') && (
                      <Badge variant="outline">Inti</Badge>
                    )}
                    <span className="text-muted-foreground tabular-nums">
                      {role._count?.rolePermissions ??
                        role.permissions?.length ??
                        0}{' '}
                      izin
                    </span>
                  </span>
                  {role.description && (
                    <span className="block text-muted-foreground">
                      {role.description}
                    </span>
                  )}
                  {lockedSelfAdmin && (
                    <span className="block text-amber-700">
                      Role admin tidak dapat dicabut dari akun sendiri.
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {canViewRoles && hasChanges && (
        <p className="text-xs text-muted-foreground tabular-nums">
          Perubahan tertunda: +{toAdd.length} ditambahkan, -{toRemove.length}{' '}
          dicabut.
        </p>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onClose}
        >
          Batal
        </Button>
        {canViewRoles && (
          <Button type="submit" disabled={isPending || !hasChanges}>
            {isPending ? 'Menyimpan...' : 'Simpan Role'}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}

export default function UserRolesDialog({
  user,
  open,
  onOpenChange,
  availableRoles,
  canViewRoles,
  currentUserId,
}: UserRolesDialogProps) {
  const formKey = `${open ? 'open' : 'closed'}-${user?.id ?? 'none'}-${(user?.roles ?? []).join(',')}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && user && (
          <UserRolesInner
            key={formKey}
            user={user}
            availableRoles={availableRoles}
            canViewRoles={canViewRoles}
            currentUserId={currentUserId}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
