import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { RbacRole } from '../services/rolesService';

type DeleteRoleDialogProps = {
  role: RbacRole | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteRoleDialog({
  role,
  isPending,
  onClose,
  onConfirm,
}: DeleteRoleDialogProps) {
  const affectedUsers = role?._count?.userRoles ?? 0;

  return (
    <Dialog
      open={role !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus role "{role?.name}"?</DialogTitle>
          <DialogDescription>
            {role
              ? affectedUsers > 0
                ? `Terdapat ${affectedUsers} pengguna yang saat ini memegang role ini. Menghapus role akan mencabut akses terkait dari seluruh pengguna tersebut secara permanen.`
                : 'Role ini akan dihapus permanen beserta seluruh mapping permission-nya.'
              : ''}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onClose}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !role}
            onClick={onConfirm}
          >
            {isPending ? 'Menghapus...' : 'Hapus Role'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
