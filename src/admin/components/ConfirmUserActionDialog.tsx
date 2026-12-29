import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { User } from '../services/usersService';

export type PendingUserAction =
  | { type: 'deactivate'; user: User }
  | { type: 'delete'; user: User }
  | null;

type ConfirmUserActionDialogProps = {
  action: PendingUserAction;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function ConfirmUserActionDialog({
  action,
  isPending,
  onClose,
  onConfirm,
}: ConfirmUserActionDialogProps) {
  const isDelete = action?.type === 'delete';

  return (
    <Dialog
      open={action !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isDelete ? 'Hapus pengguna permanen?' : 'Nonaktifkan pengguna?'}
          </DialogTitle>
          <DialogDescription>
            {action
              ? isDelete
                ? `Akun "${action.user.name}" (${action.user.email}) beserta data terkait yang bergantung padanya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
                : `"${action.user.name}" (${action.user.email}) tidak dapat login dan seluruh sesi aktifnya akan dicabut sampai akun diaktifkan kembali.`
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
            disabled={isPending || !action}
            onClick={onConfirm}
          >
            {isPending
              ? 'Memproses...'
              : isDelete
                ? 'Hapus Permanen'
                : 'Nonaktifkan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
