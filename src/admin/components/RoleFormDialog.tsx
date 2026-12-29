import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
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
import { CORE_ROLE_NAMES, ROLE_SLUG_REGEX } from '../constants/rbac';
import { useCreateRole, useUpdateRole } from '../hooks/useRoles';
import type { RbacRole } from '../services/rolesService';
import { getApiErrorMessage } from '../utils/error';

type RoleFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRole?: RbacRole | null;
  onSaved?: (role: RbacRole) => void;
};

type RoleFormInnerProps = {
  initialRole: RbacRole | null;
  onClose: () => void;
  onSaved?: (role: RbacRole) => void;
};

function RoleFormInner({
  initialRole,
  onClose,
  onSaved,
}: RoleFormInnerProps) {
  const isEdit = initialRole !== null;
  const isCoreRole = initialRole ? CORE_ROLE_NAMES.has(initialRole.name) : false;
  const isAdminCore = initialRole?.name === 'admin';

  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [name, setName] = useState(initialRole?.name ?? '');
  const [description, setDescription] = useState(initialRole?.description ?? '');
  const [isActive, setIsActive] = useState(initialRole?.isActive ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const slug = name.trim().toLowerCase();
    if (!isCoreRole) {
      if (!slug) {
        setFormError('Nama slug role wajib diisi.');
        return;
      }
      if (!ROLE_SLUG_REGEX.test(slug)) {
        setFormError(
          'Slug role harus diawali huruf kecil dan hanya berisi a-z, 0-9, _, atau -.',
        );
        return;
      }
    }

    try {
      const saved = isEdit
        ? await updateMutation.mutateAsync({
            id: initialRole.id,
            input: {
              ...(!isCoreRole ? { name: slug } : {}),
              description: description.trim(),
              ...(!isAdminCore ? { isActive } : {}),
            },
          })
        : await createMutation.mutateAsync({
            name: slug,
            ...(description.trim() ? { description: description.trim() } : {}),
            isActive,
          });

      toast.success(
        isEdit
          ? `Role "${saved.name}" berhasil diperbarui.`
          : `Role "${saved.name}" berhasil dibuat.`,
      );
      onSaved?.(saved);
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit ? 'Gagal memperbarui role.' : 'Gagal membuat role baru.',
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{isEdit ? 'Edit Role' : 'Buat Role Baru'}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? isCoreRole
              ? `Role inti "${initialRole.name}" dilindungi: nama slug tidak dapat diubah.`
              : 'Perbarui slug, deskripsi, atau status aktif role.'
            : 'Buat role RBAC baru, lalu atur matriks permission-nya di panel kanan.'}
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
          <span className="text-xs font-medium">Nama Role (slug lowercase)</span>
          <Input
            required
            disabled={isCoreRole}
            maxLength={50}
            placeholder="Contoh: catalog_admin"
            className="font-mono"
            value={name}
            onChange={(e) => setName(e.target.value.toLowerCase())}
          />
          <span className="text-xs text-muted-foreground">
            {isCoreRole
              ? 'Nama role inti tidak dapat diubah.'
              : 'Huruf kecil, angka, garis bawah (_), atau tanda hubung (-).'}
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Deskripsi (opsional)</span>
          <Input
            maxLength={255}
            placeholder="Contoh: Pengelola master katalog kendaraan"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label className="flex items-center gap-2 pt-1 text-xs">
          <input
            type="checkbox"
            checked={isActive}
            disabled={isAdminCore}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-3.5 accent-primary disabled:opacity-50"
          />
          <span>
            Role aktif
            {isAdminCore && (
              <span className="ml-1 text-muted-foreground">
                (role inti admin tidak dapat dinonaktifkan)
              </span>
            )}
          </span>
        </label>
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
              : 'Buat Role'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function RoleFormDialog({
  open,
  onOpenChange,
  initialRole = null,
  onSaved,
}: RoleFormDialogProps) {
  const formKey = `${open ? 'open' : 'closed'}-${initialRole?.id ?? 'new'}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <RoleFormInner
            key={formKey}
            initialRole={initialRole}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
