import { useMemo, useState, type FormEvent } from 'react';
import { Add01Icon } from '@hugeicons/core-free-icons';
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
import {
  FUEL_TYPE_SHORT_LABEL,
  getApiErrorMessage,
  isValidVinPrefix,
  normalizeVinPrefix,
} from '../constants/vehicleCatalog';
import { useResolvePendingVin } from '../hooks/useVehicleCatalog';
import type {
  PendingVehicle,
  VehicleCatalog,
} from '../services/vehicleCatalogService';

const SELECT_CLASS =
  'h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm md:text-xs/relaxed outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30';

type ResolveVinDialogProps = {
  vehicle: PendingVehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCatalogs: VehicleCatalog[];
  selectedCatalogId: string;
  onSelectCatalogId: (id: string) => void;
  onRequestCreateCatalog: (brandHint?: string) => void;
};

type ResolveVinInnerProps = {
  vehicle: PendingVehicle;
  activeCatalogs: VehicleCatalog[];
  selectedCatalogId: string;
  onSelectCatalogId: (id: string) => void;
  onRequestCreateCatalog: (brandHint?: string) => void;
  onClose: () => void;
};

function ResolveVinInner({
  vehicle,
  activeCatalogs,
  selectedCatalogId,
  onSelectCatalogId,
  onRequestCreateCatalog,
  onClose,
}: ResolveVinInnerProps) {
  const resolveMutation = useResolvePendingVin();
  const normalizedVin = vehicle.vin?.trim().toUpperCase() ?? null;
  const hasVin = Boolean(normalizedVin && normalizedVin.length > 0);

  const [catalogSearch, setCatalogSearch] = useState('');
  const [saveVinPrefixRule, setSaveVinPrefixRule] = useState(hasVin);
  const [vinPrefix, setVinPrefix] = useState(
    normalizedVin ? normalizedVin.slice(0, 8) : '',
  );
  const [notes, setNotes] = useState('');
  const [resolveMatchingPendingVehicles, setResolveMatchingPendingVehicles] =
    useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredCatalogs = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return activeCatalogs.filter((item) => {
      if (!item.isActive) return false;
      if (!q) return true;
      return `${item.brand} ${item.model} ${item.variant} ${item.engineCapacityCc}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeCatalogs, catalogSearch]);

  const effectivePrefix = normalizeVinPrefix(vinPrefix);
  const willUsePrefix = hasVin && (saveVinPrefixRule || effectivePrefix.length > 0);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!selectedCatalogId) {
      setFormError('Pilih katalog kendaraan tujuan terlebih dahulu.');
      return;
    }

    if (hasVin && saveVinPrefixRule) {
      if (!isValidVinPrefix(effectivePrefix)) {
        setFormError(
          'Prefix VIN wajib 4–9 karakter alfanumerik ISO 3779 (tanpa huruf I, O, atau Q).',
        );
        return;
      }
      if (normalizedVin && !normalizedVin.startsWith(effectivePrefix)) {
        setFormError(
          `Prefix '${effectivePrefix}' tidak cocok dengan awal VIN kendaraan (${normalizedVin}).`,
        );
        return;
      }
    }

    try {
      const result = await resolveMutation.mutateAsync({
        vehicleId: vehicle.id,
        catalogId: selectedCatalogId,
        saveVinPrefixRule: hasVin && saveVinPrefixRule,
        ...(hasVin && saveVinPrefixRule && effectivePrefix
          ? { vinPrefix: effectivePrefix }
          : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        ...(willUsePrefix ? { resolveMatchingPendingVehicles } : {}),
      });

      const extraCount = result.batchUpdatedCount ?? 0;
      const successMsg =
        extraCount > 0
          ? `1 kendaraan target + ${extraCount} kendaraan pending lainnya (${1 + extraCount} total) berhasil dipetakan & diverifikasi.`
          : 'Kendaraan berhasil dipetakan ke katalog & diverifikasi.';

      toast.success(successMsg);
      onClose();
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'Gagal memetakan dan memverifikasi kendaraan.',
      );
      setFormError(msg);
      toast.error(msg);
    }
  };

  const brandHint =
    vehicle.brand && vehicle.brand.toLowerCase() !== 'unknown'
      ? vehicle.brand
      : undefined;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Petakan & Verifikasi Kendaraan</DialogTitle>
        <DialogDescription>
          Tautkan kendaraan berstatus PENDING_CATALOG ke entri resmi pada
          VehicleCatalog.
        </DialogDescription>
      </DialogHeader>

      <div className="rounded-md border bg-muted/30 p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-medium text-foreground">
            {vehicle.brand} {vehicle.model} ({vehicle.year})
          </div>
          <Badge variant="outline" className="font-mono">
            {vehicle.licensePlate}
          </Badge>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span>
            VIN:{' '}
            {normalizedVin ? (
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">
                {normalizedVin}
              </code>
            ) : (
              'Tidak tersedia'
            )}
          </span>
          {vehicle.owner && (
            <span>
              Pemilik: {vehicle.owner.name} ({vehicle.owner.email})
            </span>
          )}
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {formError}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium">Katalog Kendaraan Target</span>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => onRequestCreateCatalog(brandHint)}
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              Buat Katalog Baru
            </Button>
          </div>
          <Input
            placeholder="Cari merek / model / varian..."
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
          />
          <select
            required
            value={selectedCatalogId}
            onChange={(e) => onSelectCatalogId(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Pilih varian katalog aktif...</option>
            {filteredCatalogs.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.brand} {cat.model} — {cat.variant} ({cat.engineCapacityCc}{' '}
                cc, {FUEL_TYPE_SHORT_LABEL[cat.fuelType]}
                {cat.transmission ? `, ${cat.transmission}` : ''})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2.5 rounded-md border p-3">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              disabled={!hasVin}
              checked={hasVin && saveVinPrefixRule}
              onChange={(e) => setSaveVinPrefixRule(e.target.checked)}
              className="size-3.5 accent-primary"
            />
            <span>Simpan aturan prefix VIN untuk auto-deteksi ke depannya</span>
          </label>

          {!hasVin ? (
            <p className="text-xs text-muted-foreground">
              Kendaraan ini belum memiliki VIN sehingga rule prefix otomatis
              dinonaktifkan.
            </p>
          ) : (
            saveVinPrefixRule && (
              <>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">
                      Prefix VIN (4–9 karakter)
                    </span>
                    <Input
                      maxLength={9}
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
                      Catatan Rule (opsional)
                    </span>
                    <Input
                      maxLength={255}
                      placeholder="Contoh: Dipetakan dari antrean VIN"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </label>
                </div>

                <label className="flex items-start gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={resolveMatchingPendingVehicles}
                    onChange={(e) =>
                      setResolveMatchingPendingVehicles(e.target.checked)
                    }
                    className="mt-0.5 size-3.5 accent-primary"
                  />
                  <span>
                    Verifikasi otomatis kendaraan{' '}
                    <code className="font-mono text-foreground">
                      PENDING_CATALOG
                    </code>{' '}
                    lain dengan prefix{' '}
                    <code className="font-mono font-medium text-foreground">
                      {effectivePrefix || '—'}
                    </code>
                  </span>
                </label>
              </>
            )
          )}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={resolveMutation.isPending}
          onClick={onClose}
        >
          Batal
        </Button>
        <Button type="submit" disabled={resolveMutation.isPending}>
          {resolveMutation.isPending ? 'Memproses...' : 'Petakan & Verifikasi'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ResolveVinDialog({
  vehicle,
  open,
  onOpenChange,
  activeCatalogs,
  selectedCatalogId,
  onSelectCatalogId,
  onRequestCreateCatalog,
}: ResolveVinDialogProps) {
  return (
    <Dialog open={open && vehicle !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {vehicle && (
          <ResolveVinInner
            key={vehicle.id}
            vehicle={vehicle}
            activeCatalogs={activeCatalogs}
            selectedCatalogId={selectedCatalogId}
            onSelectCatalogId={onSelectCatalogId}
            onRequestCreateCatalog={onRequestCreateCatalog}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
