import { useState, type FormEvent } from 'react';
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
import { Input } from '@/components/ui/input';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';
import type { RbacRole } from '../services/rolesService';
import type { User } from '../services/usersService';
import { getApiErrorMessage } from '../utils/error';

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialUser?: User | null;
  availableRoles: RbacRole[];
  canViewRoles: boolean;
  canManageUsers: boolean;
  currentUserId?: string;
};

type UserFormInnerProps = {
  initialUser: User | null;
  availableRoles: RbacRole[];
  canViewRoles: boolean;
  canManageUsers: boolean;
  currentUserId?: string;
  onClose: () => void;
};

function UserFormInner({
  initialUser,
  availableRoles,
  canViewRoles,
  canManageUsers,
  currentUserId,
  onClose,
}: UserFormInnerProps) {
  const isEdit = initialUser !== null;
  const isSelf = initialUser?.id === currentUserId;
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const activeRoles = availableRoles.filter((role) => role.isActive);

  const [name, setName] = useState(initialUser?.name ?? '');
  const [email, setEmail] = useState(initialUser?.email ?? '');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(initialUser?.phone ?? '');
  const [isActive, setIsActive] = useState(initialUser?.isActive ?? true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setFormError('Nama wajib diisi.');
      return;
    }

    if (!isEdit) {
      if (!trimmedEmail) {
        setFormError('Email wajib diisi.');
        return;
      }
      if (password.length < 8) {
        setFormError('Kata sandi minimal 8 karakter.');
        return;
      }
    }

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          id: initialUser.id,
          input: {
            name: trimmedName,
            phone: trimmedPhone,
            ...(canManageUsers && !isSelf ? { isActive } : {}),
          },
        });
        toast.success('Profil pengguna berhasil diperbarui.');
      } else {
        await createMutation.mutateAsync({
          name: trimmedName,
          email: trimmedEmail,
          password,
          ...(trimmedPhone ? { phone: trimmedPhone } : {}),
          isActive,
          ...(canViewRoles && selectedRoleIds.length > 0
            ? { roleIds: selectedRoleIds }
            : {}),
        });
        toast.success(`Pengguna "${trimmedName}" berhasil ditambahkan.`);
      }
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit
          ? 'Gagal memperbarui pengguna.'
          : 'Gagal menambahkan pengguna baru.',
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? 'Perbarui data profil dan status akun pengguna.'
            : 'Buat akun baru yang langsung terverifikasi (emailVerified = true) dan tentukan role RBAC awal.'}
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

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Nama Lengkap</span>
          <Input
            required
            maxLength={120}
            autoComplete="name"
            placeholder="Contoh: Siti Rahma"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Email</span>
          <Input
            required={!isEdit}
            disabled={isEdit}
            type="email"
            maxLength={255}
            autoComplete="email"
            placeholder="nama@auto.local"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {!isEdit && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">
              Kata Sandi (minimal 8 karakter)
            </span>
            <Input
              required
              type="password"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Telepon (opsional)</span>
          <Input
            type="tel"
            maxLength={30}
            autoComplete="tel"
            placeholder="081234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>

        {!isEdit && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Role RBAC Awal</span>
            {!canViewRoles ? (
              <p className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                Izin <code className="font-mono">role.view</code> diperlukan
                untuk memilih role saat pembuatan user. Akun akan dibuat tanpa
                role hingga ditugaskan.
              </p>
            ) : activeRoles.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Belum ada role aktif tersedia.
              </p>
            ) : (
              <div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2.5">
                {activeRoles.map((role) => (
                  <label
                    key={role.id}
                    className="flex items-start gap-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={selectedRoleIds.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                      className="mt-0.5 size-3.5 accent-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="font-mono font-medium">
                          {role.name}
                        </span>
                        {(role.name === 'admin' || role.name === 'driver') && (
                          <Badge variant="outline">Inti</Badge>
                        )}
                      </span>
                      {role.description && (
                        <span className="block truncate text-muted-foreground">
                          {role.description}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {(!isEdit || canManageUsers) && (
          <label className="flex items-center gap-2 pt-1 text-xs">
            <input
              type="checkbox"
              checked={isActive}
              disabled={isEdit && isSelf}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-3.5 accent-primary disabled:opacity-50"
            />
            <span>
              Akun aktif
              {isEdit && isSelf && (
                <span className="ml-1 text-muted-foreground">
                  (tidak dapat menonaktifkan akun sendiri)
                </span>
              )}
            </span>
          </label>
        )}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onClose}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Menyimpan...'
            : isEdit
              ? 'Simpan Perubahan'
              : 'Tambah Pengguna'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function UserFormDialog({
  open,
  onOpenChange,
  initialUser = null,
  availableRoles,
  canViewRoles,
  canManageUsers,
  currentUserId,
}: UserFormDialogProps) {
  const formKey = `${open ? 'open' : 'closed'}-${initialUser?.id ?? 'new'}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <UserFormInner
            key={formKey}
            initialUser={initialUser}
            availableRoles={availableRoles}
            canViewRoles={canViewRoles}
            canManageUsers={canManageUsers}
            currentUserId={currentUserId}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
