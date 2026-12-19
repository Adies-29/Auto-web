import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Add01Icon,
  Delete01Icon,
  Edit01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useBrands,
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from '../hooks/useBrands';
import type { Brand } from '../services/brandsService';

type FormState = { name: string; logoUrl: string };

const EMPTY_FORM: FormState = { name: '', logoUrl: '' };

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

function BrandMark({ brand }: { brand: Brand }) {
  const initials = brand.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-[0.625rem] font-semibold text-muted-foreground">
      {initials}
      {brand.logoUrl && (
        <img
          src={brand.logoUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full bg-card object-contain p-1"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      )}
    </span>
  );
}

type BrandFormDialogProps = {
  brand: Brand | null;
  onClose: () => void;
};

function BrandFormDialog({ brand, onClose }: BrandFormDialogProps) {
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const [form, setForm] = useState<FormState>(() =>
    brand
      ? {
          name: brand.name,
          logoUrl: brand.logoUrl ?? '',
        }
      : EMPTY_FORM,
  );
  const pending = createBrand.isPending || updateBrand.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();

    if (!name) {
      toast.error('Nama brand wajib diisi.');
      return;
    }

    const input = {
      name,
      logoUrl: form.logoUrl,
    };

    try {
      if (brand) {
        await updateBrand.mutateAsync({ id: brand.id, input });
        toast.success(`Brand ${name} diperbarui.`);
      } else {
        await createBrand.mutateAsync(input);
        toast.success(`Brand ${name} ditambahkan.`);
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Gagal menyimpan brand. Coba lagi.'));
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{brand ? 'Edit brand' : 'Tambah brand'}</DialogTitle>
            <DialogDescription>
              {brand
                ? 'Perbarui informasi brand yang tampil di aplikasi.'
                : 'Brand baru langsung tersedia untuk dipilih pengguna.'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Nama brand</span>
              <Input
                required
                autoFocus
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Toyota"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">URL logo — opsional</span>
              <Input
                type="url"
                value={form.logoUrl}
                onChange={(event) =>
                  setForm({ ...form, logoUrl: event.target.value })
                }
                placeholder="https://contoh.com/logo.png"
              />
              <span className="text-xs text-muted-foreground">
                Jika kosong atau gagal dimuat, inisial nama brand yang dipakai.
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? 'Menyimpan...'
                : brand
                  ? 'Simpan perubahan'
                  : 'Simpan brand'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function BrandPage() {
  const { data: brands, isLoading, isError, refetch } = useBrands();
  const deleteBrand = useDeleteBrand();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);

  const list = brands ?? [];
  const keyword = search.trim().toLowerCase();
  const filtered = keyword
    ? list.filter((brand) => brand.name.toLowerCase().includes(keyword))
    : list;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteBrand.mutateAsync(deleteTarget.id);
      toast.success(`Brand ${deleteTarget.name} dihapus.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Gagal menghapus brand. Coba lagi.'));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Brand</h1>
          <p className="text-sm text-muted-foreground">
            Kelola merek kendaraan yang tampil di aplikasi AUTO.
          </p>
        </div>
        <Button onClick={openCreate}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
          Tambah Brand
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Daftar Brand
                <Badge variant="secondary" className="tabular-nums">
                  {list.length}
                </Badge>
              </CardTitle>
              <CardDescription>
                {keyword
                  ? `${filtered.length} dari ${list.length} brand cocok dengan pencarian`
                  : 'Merek kendaraan yang bisa dipilih pengguna di aplikasi.'}
              </CardDescription>
            </div>
            <div className="relative">
              <HugeiconsIcon
                icon={Search01Icon}
                strokeWidth={2}
                className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari brand..."
                aria-label="Cari brand"
                className="w-full pl-8 sm:w-64"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3].map((key) => (
                <Skeleton key={key} className="h-9 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Gagal memuat daftar brand.</span>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand</TableHead>
                  <TableHead>Diperbarui</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="py-8 text-center text-muted-foreground"
                    >
                      <p>Belum ada brand. Tambahkan brand pertama.</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={openCreate}
                      >
                        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
                        Tambah brand pertama
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="py-8 text-center text-muted-foreground"
                    >
                      <p>Tidak ada brand yang cocok dengan “{search.trim()}”.</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={() => setSearch('')}
                      >
                        Reset pencarian
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <BrandMark brand={brand} />
                          <span className="font-medium">{brand.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {formatDate(brand.updatedAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Edit brand ${brand.name}`}
                            title="Edit"
                            onClick={() => openEdit(brand)}
                          >
                            <HugeiconsIcon icon={Edit01Icon} strokeWidth={2} />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Hapus brand ${brand.name}`}
                            title="Hapus"
                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(brand)}
                          >
                            <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {formOpen && (
        <BrandFormDialog
          brand={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {deleteTarget && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus brand {deleteTarget.name}?</DialogTitle>
              <DialogDescription>
                Brand akan dihapus permanen dan tidak bisa dikembalikan.
                Kendaraan yang memakai brand ini perlu diperbarui.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={deleteBrand.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteBrand.isPending}
                onClick={handleDelete}
              >
                {deleteBrand.isPending ? 'Menghapus...' : 'Hapus brand'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
