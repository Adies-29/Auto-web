import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { toast } from 'sonner';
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
  createAdminAccount,
  getAdminAccounts,
  setAdminAccountStatus,
  type AdminAccount,
  type CreateAdminInput,
} from '../services/usersService';

const ADMIN_QUERY_KEY = ['admin-accounts'];

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  if (error instanceof Error && error.message.startsWith('Respons GET')) {
    return error.message;
  }

  return fallback;
}

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [adminToDisable, setAdminToDisable] = useState<AdminAccount | null>(
    null,
  );
  const [form, setForm] = useState<CreateAdminInput>({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const adminsQuery = useQuery({
    queryKey: ADMIN_QUERY_KEY,
    queryFn: getAdminAccounts,
  });
  const admins = adminsQuery.data ?? [];
  const activeAdminCount = admins.filter((admin) => admin.isActive).length;

  const resetForm = () =>
    setForm({ name: '', email: '', phone: '', password: '' });

  const createAdminMutation = useMutation({
    mutationFn: createAdminAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY });
      toast.success('Admin berhasil ditambahkan.');
      setIsAddDialogOpen(false);
      resetForm();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, 'Gagal menambahkan admin.')),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => setAdminAccountStatus(id, isActive),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY });
      toast.success(
        variables.isActive
          ? 'Admin berhasil diaktifkan.'
          : 'Admin berhasil dinonaktifkan.',
      );
      setAdminToDisable(null);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, 'Gagal mengubah status admin.')),
  });

  const handleCreateAdmin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createAdminMutation.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Kelola akun admin dan akses ke panel admin.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
          Tambah Admin
        </Button>
      </div>

      <Card size="sm">
        <CardHeader>
          <CardDescription>Total admin aktif</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums">
            {adminsQuery.isLoading ? '—' : activeAdminCount}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Admin</CardTitle>
          <CardDescription>
            Admin nonaktif tidak dapat mengakses panel setelah backend
            menerapkan status akun.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {adminsQuery.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : adminsQuery.isError ? (
            <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>
                {getErrorMessage(
                  adminsQuery.error,
                  'Gagal memuat daftar admin.',
                )}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => adminsQuery.refetch()}
              >
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telepon</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      Belum ada akun admin.
                    </TableCell>
                  </TableRow>
                ) : (
                  admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell className="font-medium">
                        {admin.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {admin.email}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {admin.phone || '—'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            admin.isActive
                              ? 'bg-emerald-600/10 text-emerald-700'
                              : 'bg-muted text-muted-foreground'
                          }
                        >
                          {admin.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {admin.isActive ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={
                              statusMutation.isPending || activeAdminCount <= 1
                            }
                            title={
                              activeAdminCount <= 1
                                ? 'Admin aktif terakhir tidak dapat dinonaktifkan.'
                                : undefined
                            }
                            onClick={() => setAdminToDisable(admin)}
                          >
                            Nonaktifkan
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({
                                id: admin.id,
                                isActive: true,
                              })
                            }
                          >
                            Aktifkan
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isAddDialogOpen}
        onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent>
          <form
            onSubmit={handleCreateAdmin}
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>Tambah Admin</DialogTitle>
              <DialogDescription>
                Buat akun baru dengan akses ke panel admin.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Nama</span>
                <Input
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Email</span>
                <Input
                  required
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Telepon</span>
                <Input
                  required
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">
                  Password (minimal 8 karakter)
                </span>
                <Input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                />
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={createAdminMutation.isPending}
                onClick={() => setIsAddDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={createAdminMutation.isPending}>
                {createAdminMutation.isPending
                  ? 'Menyimpan...'
                  : 'Simpan Admin'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={adminToDisable !== null}
        onOpenChange={(open) => {
          if (!open) setAdminToDisable(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nonaktifkan admin?</DialogTitle>
            <DialogDescription>
              {adminToDisable
                ? `${adminToDisable.name} tidak dapat mengakses panel admin sampai akunnya diaktifkan kembali.`
                : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={statusMutation.isPending}
              onClick={() => setAdminToDisable(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={statusMutation.isPending || !adminToDisable}
              onClick={() => {
                if (!adminToDisable) return;
                statusMutation.mutate({
                  id: adminToDisable.id,
                  isActive: false,
                });
              }}
            >
              {statusMutation.isPending ? 'Menyimpan...' : 'Nonaktifkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
