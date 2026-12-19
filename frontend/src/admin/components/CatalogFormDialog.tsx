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
import {
  FUEL_TYPE_OPTIONS,
  getApiErrorMessage,
  TRANSMISSION_OPTIONS,
  VISION_CLASS_NAMES,
} from '../constants/vehicleCatalog';
import {
  useCreateVehicleCatalog,
  useUpdateVehicleCatalog,
} from '../hooks/useVehicleCatalog';
import type {
  FuelType,
  VehicleCatalog,
} from '../services/vehicleCatalogService';

const SELECT_CLASS =
  'h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm md:text-xs/relaxed outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30';

type CatalogFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCatalog?: VehicleCatalog | null;
  initialBrandHint?: string;
  onSaved?: (catalog: VehicleCatalog) => void;
};

type CatalogFormInnerProps = {
  initialCatalog: VehicleCatalog | null;
  initialBrandHint?: string;
  onClose: () => void;
  onSaved?: (catalog: VehicleCatalog) => void;
};

function CatalogFormInner({
  initialCatalog,
  initialBrandHint,
  onClose,
  onSaved,
}: CatalogFormInnerProps) {
  const isEdit = initialCatalog !== null;
  const createMutation = useCreateVehicleCatalog();
  const updateMutation = useUpdateVehicleCatalog();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [brand, setBrand] = useState(
    initialCatalog?.brand ?? initialBrandHint ?? '',
  );
  const [model, setModel] = useState(initialCatalog?.model ?? '');
  const [variant, setVariant] = useState(initialCatalog?.variant ?? '');
  const [engineCapacityCc, setEngineCapacityCc] = useState(
    initialCatalog ? String(initialCatalog.engineCapacityCc) : '',
  );
  const [fuelType, setFuelType] = useState<FuelType>(
    initialCatalog?.fuelType ?? 'PETROL',
  );
  const [transmission, setTransmission] = useState(
    initialCatalog?.transmission ?? '',
  );
  const [visionClassName, setVisionClassName] = useState(
    initialCatalog?.visionClassName ?? '',
  );
  const [isActive, setIsActive] = useState(initialCatalog?.isActive ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedBrand = brand.trim();
    const trimmedModel = model.trim();
    const trimmedVariant = variant.trim();
    const parsedCc = Number(engineCapacityCc);

    if (!trimmedBrand || !trimmedModel || !trimmedVariant) {
      setFormError('Merek, model, dan varian wajib diisi.');
      return;
    }
    if (!Number.isInteger(parsedCc) || parsedCc < 100 || parsedCc > 15000) {
      setFormError('Kapasitas mesin harus bilangan bulat 100–15.000 cc.');
      return;
    }

    try {
      const saved = isEdit
        ? await updateMutation.mutateAsync({
            id: initialCatalog.id,
            input: {
              brand: trimmedBrand,
              model: trimmedModel,
              variant: trimmedVariant,
              engineCapacityCc: parsedCc,
              fuelType,
              transmission: transmission.trim(),
              visionClassName: visionClassName.trim(),
              isActive,
            },
          })
        : await createMutation.mutateAsync({
            brand: trimmedBrand,
            model: trimmedModel,
            variant: trimmedVariant,
            engineCapacityCc: parsedCc,
            fuelType,
            ...(transmission.trim()
              ? { transmission: transmission.trim() }
              : {}),
            ...(visionClassName.trim()
              ? { visionClassName: visionClassName.trim() }
              : {}),
          });

      toast.success(
        isEdit
          ? 'Katalog kendaraan berhasil diperbarui.'
          : `${saved.brand} ${saved.model} ${saved.variant} ditambahkan ke katalog.`,
      );
      onSaved?.(saved);
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit
          ? 'Gagal memperbarui katalog kendaraan.'
          : 'Gagal menambahkan katalog kendaraan.',
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? 'Edit Katalog Kendaraan' : 'Tambah Katalog Kendaraan'}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? 'Perbarui spesifikasi master kendaraan. Perubahan kapasitas atau varian berlaku untuk katalog resmi.'
            : 'Tambahkan entri resmi merek, model, varian, kapasitas mesin, dan label AI Vision (opsional).'}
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
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Merek</span>
            <Input
              required
              maxLength={60}
              placeholder="Contoh: Toyota"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Model</span>
            <Input
              required
              maxLength={80}
              placeholder="Contoh: Avanza"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Varian / Tipe</span>
          <Input
            required
            maxLength={80}
            placeholder="Contoh: 1.5 G CVT"
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Kapasitas Mesin (cc)</span>
            <Input
              required
              type="number"
              min={100}
              max={15000}
              step={1}
              placeholder="1496"
              value={engineCapacityCc}
              onChange={(e) => setEngineCapacityCc(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Bahan Bakar</span>
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value as FuelType)}
              className={SELECT_CLASS}
            >
              {FUEL_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Transmisi (opsional)</span>
            <Input
              maxLength={30}
              list="vehicle-catalog-transmission-list"
              placeholder="MT / AT / CVT"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
            />
            <datalist id="vehicle-catalog-transmission-list">
              {TRANSMISSION_OPTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">
              Label AI Vision (opsional)
            </span>
            <select
              value={visionClassName}
              onChange={(e) => setVisionClassName(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">Tidak Terhubung AI Vision</option>
              {VISION_CLASS_NAMES.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isEdit && (
          <label className="flex items-center gap-2 pt-1 text-xs">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-3.5 accent-primary"
            />
            <span>Katalog aktif (dapat dipilih driver di aplikasi mobile)</span>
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
              : 'Tambah Katalog'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function CatalogFormDialog({
  open,
  onOpenChange,
  initialCatalog = null,
  initialBrandHint,
  onSaved,
}: CatalogFormDialogProps) {
  const formKey = `${open ? 'open' : 'closed'}-${initialCatalog?.id ?? 'new'}-${initialBrandHint ?? ''}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <CatalogFormInner
            key={formKey}
            initialCatalog={initialCatalog}
            initialBrandHint={initialBrandHint}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
