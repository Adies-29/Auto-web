import { useState, type FormEvent } from 'react';
import { Add01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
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
import { Skeleton } from '@/components/ui/skeleton';
import {
  getApiErrorMessage,
  isValidVinPrefix,
  normalizeVinPrefix,
} from '../constants/vehicleCatalog';
import {
  useCreateVinRule,
  useDeleteVinRule,
  useVinRules,
} from '../hooks/useVehicleCatalog';
import type { VehicleCatalog } from '../services/vehicleCatalogService';

type VinRulesDialogProps = {
  catalog: VehicleCatalog | null;
  onOpenChange: (open: boolean) => void;
};

type VinRulesInnerProps = {
  catalog: VehicleCatalog;
  onClose: () => void;
};

function VinRulesInner({ catalog, onClose }: VinRulesInnerProps) {
  const rulesQuery = useVinRules(catalog.id, true);
  const createRuleMutation = useCreateVinRule();
  const deleteRuleMutation = useDeleteVinRule();

  const [vinPrefix, setVinPrefix] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const normalizedPrefix = normalizeVinPrefix(vinPrefix);
  const wmiPreview =
    normalizedPrefix.length >= 3 ? normalizedPrefix.slice(0, 3) : '—';

  const handleAddRule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!isValidVinPrefix(normalizedPrefix)) {
      setFormError(
        'Prefix VIN wajib 4–9 karakter alfanumerik ISO 3779 (tanpa huruf I, O, atau Q).',
      );
      return;
    }

    try {
      await createRuleMutation.mutateAsync({
        catalogId: catalog.id,
        input: {
          vinPrefix: normalizedPrefix,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
      });
      toast.success(`Aturan prefix '${normalizedPrefix}' ditambahkan.`);
      setVinPrefix('');
      setNotes('');
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Gagal menambahkan aturan prefix VIN.');
      setFormError(msg);
      toast.error(msg);
    }
  };

  const handleDeleteRule = async (ruleId: string, prefixLabel: string) => {
    try {
      await deleteRuleMutation.mutateAsync({ catalogId: catalog.id, ruleId });
      setConfirmDeleteId(null);
      toast.success(`Aturan prefix '${prefixLabel}' dihapus.`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal menghapus aturan VIN.'));
    }
  };

  const rules = rulesQuery.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Aturan Prefix VIN</DialogTitle>
        <DialogDescription>
          {catalog.brand} {catalog.model} {catalog.variant} ({catalog.engineCapacityCc} cc)
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">
            Aturan Terdaftar ({rules.length})
          </span>
        </div>

        {rulesQuery.isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : rulesQuery.isError ? (
          <div className="flex items-center justify-between rounded-md border p-3 text-xs text-muted-foreground">
            <span>
              {getApiErrorMessage(rulesQuery.error, 'Gagal memuat aturan VIN.')}
            </span>
            <Button
              size="xs"
              variant="outline"
              onClick={() => rulesQuery.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        ) : rules.length === 0 ? (
          <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
            Belum ada aturan prefix VIN untuk varian ini.
          </div>
        ) : (
          <div className="max-h-48 divide-y overflow-y-auto rounded-md border">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono font-medium">
                      {rule.vinPrefix}
                    </code>
                    <Badge variant="outline">WMI: {rule.wmi}</Badge>
                    {!rule.isActive && (
                      <Badge variant="secondary">Nonaktif</Badge>
                    )}
                  </div>
                  {rule.notes && (
                    <p className="mt-1 truncate text-muted-foreground">
                      {rule.notes}
                    </p>
                  )}
                </div>

                {confirmDeleteId === rule.id ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      size="xs"
                      variant="destructive"
                      disabled={deleteRuleMutation.isPending}
                      onClick={() => handleDeleteRule(rule.id, rule.vinPrefix)}
                    >
                      Hapus
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={deleteRuleMutation.isPending}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Batal
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    title="Hapus aturan VIN"
                    onClick={() => setConfirmDeleteId(rule.id)}
                  >
                    <HugeiconsIcon
                      icon={Delete02Icon}
                      strokeWidth={2}
                      className="text-muted-foreground hover:text-destructive"
                    />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={handleAddRule}
        className="flex flex-col gap-3 rounded-md border bg-muted/20 p-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Tambah Aturan Prefix Baru</span>
          <Badge variant="outline" className="font-mono">
            WMI: {wmiPreview}
          </Badge>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive"
          >
            {formError}
          </div>
        )}

        <div className="grid gap-2.5 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              Prefix VIN (4–9 karakter)
            </span>
            <Input
              maxLength={9}
              placeholder="MHKA4DA2J"
              className="font-mono uppercase"
              value={vinPrefix}
              onChange={(e) => {
                setVinPrefix(normalizeVinPrefix(e.target.value));
                setFormError(null);
              }}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              Catatan (opsional)
            </span>
            <Input
              maxLength={255}
              placeholder="Contoh: ADM CKD 2022+"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={createRuleMutation.isPending}
          >
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            {createRuleMutation.isPending ? 'Menyimpan...' : 'Tambah Rule'}
          </Button>
        </div>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Tutup
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function VinRulesDialog({
  catalog,
  onOpenChange,
}: VinRulesDialogProps) {
  return (
    <Dialog open={catalog !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {catalog && (
          <VinRulesInner
            key={catalog.id}
            catalog={catalog}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
