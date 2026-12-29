import { useMemo, useState, type FormEvent } from 'react';
import { Logout01Icon, ShieldKeyIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useNavigate } from 'react-router-dom';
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
import { ALLOW_DEV_AUTH_BYPASS } from '../config/navigation';
import { getModuleLabel, sortModuleKeys } from '../constants/rbac';
import { useUpdateUser } from '../hooks/useUsers';
import {
  hasAnyPermission,
  logout,
  logoutAllSessions,
  setStoredAdminUser,
  useCurrentAdmin,
  type AuthUser,
} from '../services/authService';
import { getApiErrorMessage } from '../utils/error';

type ProfileFormProps = {
  user: AuthUser;
  canEditProfile: boolean;
};

function ProfileForm({ user, canEditProfile }: ProfileFormProps) {
  const updateUserMutation = useUpdateUser();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');

  const isDirty =
    name.trim() !== user.name || phone.trim() !== (user.phone ?? '');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canEditProfile) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName) {
      toast.error('Nama tidak boleh kosong.');
      return;
    }

    try {
      const updated = await updateUserMutation.mutateAsync({
        id: user.id,
        input: {
          name: trimmedName,
          phone: trimmedPhone,
        },
      });
      setStoredAdminUser({
        ...user,
        name: updated.name,
        phone: updated.phone,
        updatedAt: updated.updatedAt,
      });
      toast.success('Profil akun berhasil diperbarui.');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal memperbarui profil.'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Nama Lengkap</span>
          <Input
            required
            maxLength={120}
            disabled={!canEditProfile || updateUserMutation.isPending}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Telepon</span>
          <Input
            type="tel"
            maxLength={30}
            disabled={!canEditProfile || updateUserMutation.isPending}
            placeholder="081234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Email</span>
        <Input disabled value={user.email} className="bg-muted/40" />
        <span className="text-xs text-muted-foreground">
          Alamat email digunakan untuk masuk dan bersifat read-only.
        </span>
      </label>

      {!canEditProfile ? (
        <p className="text-xs text-muted-foreground">
          Akun Anda belum memiliki izin{' '}
          <code className="font-mono">user.edit.own</code> untuk mengubah
          profil.
        </p>
      ) : (
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={!isDirty || updateUserMutation.isPending}
          >
            {updateUserMutation.isPending ? 'Menyimpan...' : 'Simpan Profil'}
          </Button>
        </div>
      )}
    </form>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { data: currentAdmin, isLoading } = useCurrentAdmin();
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);

  const handleLogoutCurrent = async () => {
    setIsLoggingOut(true);
    try {
      await logout((path) => navigate(path, { replace: true }));
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleConfirmLogoutAll = async () => {
    setIsLoggingOutAll(true);
    try {
      const result = await logoutAllSessions((path) =>
        navigate(path, { replace: true }),
      );
      setLogoutAllOpen(false);
      if (result.remoteRevoked) {
        toast.success('Semua sesi aktif telah diakhiri.');
      } else {
        toast.warning(
          'Keluar dari perangkat ini. Gagal menghubungi server untuk mencabut perangkat lain.',
        );
      }
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  const canEditProfile =
    ALLOW_DEV_AUTH_BYPASS ||
    hasAnyPermission(currentAdmin?.permissions, ['user.edit.own', 'user.edit']);

  const activeRoles = useMemo(() => {
    if (!currentAdmin) return [];
    if (currentAdmin.roles && currentAdmin.roles.length > 0) {
      return currentAdmin.roles;
    }
    return [currentAdmin.role.toLowerCase()];
  }, [currentAdmin]);

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const perm of currentAdmin?.permissions ?? []) {
      const moduleKey = perm.split('.')[0] || 'other';
      const list = map.get(moduleKey) ?? [];
      list.push(perm);
      map.set(moduleKey, list);
    }
    return sortModuleKeys(map.keys()).map((moduleKey) => ({
      moduleKey,
      label: getModuleLabel(moduleKey),
      items: (map.get(moduleKey) ?? []).sort(),
    }));
  }, [currentAdmin]);

  const totalPermissions = currentAdmin?.permissions?.length ?? 0;
  const isAccountActive = currentAdmin?.isActive !== false;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Pengaturan profil akun saya, ringkasan hak akses, dan sesi aktif.
        </p>
      </div>

      {isLoading && !currentAdmin ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : !currentAdmin ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            Data profil tidak tersedia. Silakan masuk ulang.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Card 1: Profil Saya */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Profil Saya</CardTitle>
              <CardDescription>
                Perbarui informasi kontak pada akun Anda. Untuk mengelola
                pengguna lain dan role, buka menu Pengguna.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm
                key={`${currentAdmin.id}-${currentAdmin.name}-${currentAdmin.phone ?? ''}`}
                user={currentAdmin}
                canEditProfile={canEditProfile}
              />
            </CardContent>
          </Card>

          {/* Card 2: Hak Akses & Sesi Aktif */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-1.5">
                    <HugeiconsIcon
                      icon={ShieldKeyIcon}
                      strokeWidth={2}
                      className="size-4"
                    />
                    Hak Akses & Sesi Aktif
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Ringkasan role dan izin efektif akun Anda.
                  </CardDescription>
                </div>
                <Badge
                  className={
                    isAccountActive
                      ? 'bg-emerald-600/10 text-emerald-700'
                      : 'bg-muted text-muted-foreground'
                  }
                >
                  {isAccountActive ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <p className="mb-1.5 text-xs font-medium text-foreground">
                  Role Aktif
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeRoles.length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Belum ada role aktif.
                    </span>
                  ) : (
                    activeRoles.map((roleName) => (
                      <Badge
                        key={roleName}
                        variant="secondary"
                        className="font-mono"
                      >
                        {roleName}
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-foreground tabular-nums">
                  Ringkasan Izin Aktif ({totalPermissions})
                </p>
                {groupedPermissions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Tidak ada izin aktif terdeteksi.
                  </p>
                ) : (
                  <div className="flex max-h-56 flex-col gap-2 overflow-y-auto rounded-md border p-2.5">
                    {groupedPermissions.map((group) => (
                      <div key={group.moduleKey} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-foreground">
                            {group.label}
                          </span>
                          <span className="text-[0.625rem] text-muted-foreground tabular-nums">
                            {group.items.length} izin
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {group.items.map((perm) => (
                            <Badge
                              key={perm}
                              variant="outline"
                              className="font-mono"
                            >
                              {perm}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={isLoggingOut || isLoggingOutAll}
                  onClick={() => void handleLogoutCurrent()}
                >
                  <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                  {isLoggingOut ? 'Memproses...' : 'Logout dari Sesi Ini'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={isLoggingOut || isLoggingOutAll}
                  onClick={() => setLogoutAllOpen(true)}
                >
                  <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                  Keluar dari Semua Perangkat
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sibling Dialog sesuai aturan @base-ui/react */}
      <Dialog
        open={logoutAllOpen}
        onOpenChange={(open) => {
          if (!open && !isLoggingOutAll) {
            setLogoutAllOpen(false);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keluar dari semua perangkat?</DialogTitle>
            <DialogDescription>
              Seluruh sesi aktif akun Anda di semua browser dan perangkat lain
              akan dicabut. Anda perlu masuk ulang untuk melanjutkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isLoggingOutAll}
              onClick={() => setLogoutAllOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isLoggingOutAll}
              onClick={() => void handleConfirmLogoutAll()}
            >
              {isLoggingOutAll ? 'Memproses...' : 'Ya, Keluar Semua'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
