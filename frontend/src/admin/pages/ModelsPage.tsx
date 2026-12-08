import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useActivateModelVersion,
  useAddModelVersion,
  useDeleteModelVersion,
  useModels,
} from '../hooks/useModels';
import type { AiModel, ModelVersion } from '../services/modelsService';

const numberFormat = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
});

const formatDate = (value: string | null) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const versionMeta = (version: ModelVersion) =>
  [
    version.accuracy != null
      ? `Akurasi ${numberFormat.format(version.accuracy)}%`
      : null,
    version.trainedAt ? `dilatih ${formatDate(version.trainedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ') || 'Belum ada detail';

function AddVersionSheet({ model }: { model: AiModel }) {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState('');
  const [accuracy, setAccuracy] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const addVersion = useAddModelVersion();

  const reset = () => {
    setVersion('');
    setAccuracy('');
    setNotes('');
    setFile(null);
  };

  const close = () => {
    setOpen(false);
    reset();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!version.trim()) {
      toast.error('Versi wajib diisi.');
      return;
    }
    if (!file) {
      toast.error('File model wajib dipilih.');
      return;
    }

    try {
      await addVersion.mutateAsync({
        modelId: model.id,
        input: {
          version: version.trim(),
          accuracy: accuracy ? Number(accuracy) : null,
          notes,
          file,
        },
      });
      toast.success(`Versi ${version.trim()} ditambahkan.`);
      close();
    } catch {
      toast.error('Gagal menyimpan versi. Coba lagi.');
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
        Tambah versi
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) reset();
        }}
      >
        <DialogContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Tambah versi</DialogTitle>
              <DialogDescription>{model.name}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Versi</span>
                <Input
                  value={version}
                  onChange={(event) => setVersion(event.target.value)}
                  placeholder="v2"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">File model</span>
                <Input
                  type="file"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
                <span className="text-xs text-muted-foreground">
                  {file
                    ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`
                    : 'Format dan batas ukuran divalidasi backend.'}
                </span>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Akurasi (%) — opsional</span>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  inputMode="decimal"
                  value={accuracy}
                  onChange={(event) => setAccuracy(event.target.value)}
                  placeholder="91.2"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Catatan — opsional</span>
                <Input
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Dataset ulasan Q4"
                />
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={close}>
                Batal
              </Button>
              <Button
                type="submit"
                disabled={addVersion.isPending}
              >
                {addVersion.isPending ? 'Menyimpan...' : 'Simpan versi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ModelCard({ model }: { model: AiModel }) {
  const activate = useActivateModelVersion();
  const removeVersion = useDeleteModelVersion();
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ModelVersion | null>(null);

  const active =
    model.versions.find((version) => version.id === model.activeVersionId) ??
    model.versions.find((version) => version.status === 'ACTIVE');
  const archived = model.versions.filter(
    (version) => version.id !== active?.id,
  );

  const handleActivate = async (version: ModelVersion) => {
    setActivatingId(version.id);
    try {
      await activate.mutateAsync({ modelId: model.id, versionId: version.id });
      toast.success(`Versi ${version.version} sekarang aktif.`);
    } catch {
      toast.error('Gagal mengaktifkan versi. Coba lagi.');
    } finally {
      setActivatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await removeVersion.mutateAsync({
        modelId: model.id,
        versionId: deleteTarget.id,
      });
      toast.success(`Versi ${deleteTarget.version} dihapus.`);
      setDeleteTarget(null);
    } catch {
      toast.error('Gagal menghapus versi. Coba lagi.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle>{model.name}</CardTitle>
            <CardDescription>{model.description}</CardDescription>
          </div>
          <AddVersionSheet model={model} />
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {active ? (
          <div className="flex items-center gap-3 rounded-md border bg-muted/40 px-3 py-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium">{active.version}</span>
                <Badge className="bg-emerald-600/10 text-emerald-700">
                  Aktif
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {versionMeta(active)}
              </p>
            </div>
            {active.notes && (
              <p className="ml-auto hidden max-w-56 truncate text-xs text-muted-foreground sm:block">
                {active.notes}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada versi aktif.</p>
        )}

        {archived.length > 0 && (
          <div className="flex flex-col">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Versi tersimpan
            </p>
            {archived.map((version) => (
              <div
                key={version.id}
                className="flex items-center justify-between gap-3 border-t py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{version.version}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {versionMeta(version)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activatingId !== null}
                    onClick={() => handleActivate(version)}
                  >
                    {activatingId === version.id
                      ? 'Mengaktifkan...'
                      : 'Jadikan aktif'}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(version)}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {deleteTarget && (
        <Dialog
          open
          onOpenChange={(next) => {
            if (!next) setDeleteTarget(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus versi {deleteTarget.version}?</DialogTitle>
              <DialogDescription>
                Versi ini akan dihapus permanen dari riwayat dan tidak bisa
                dikembalikan.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={removeVersion.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={removeVersion.isPending}
                onClick={handleDelete}
              >
                {removeVersion.isPending ? 'Menghapus...' : 'Hapus versi'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}

export default function ModelsPage() {
  const { data: models, isLoading, isError, refetch } = useModels();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Model AI</h1>
        <p className="text-sm text-muted-foreground">
          Kelola versi model yang dipakai backend AUTO.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1].map((key) => (
            <Skeleton key={key} className="h-48 w-full" />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-3 text-muted-foreground">
            <span>Gagal memuat model.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : (models ?? []).length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground">
            Belum ada model AI.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(models ?? []).map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}
