import { LockKeyIcon, Logout01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ALLOW_DEV_AUTH_BYPASS,
  getFirstAllowedAdminRoute,
} from '../config/navigation';
import {
  canAccessAdminPanel,
  logout,
  useCurrentAdmin,
} from '../services/authService';

type AccessDeniedStateProps = {
  title?: string;
  description?: string;
  backTo?: string;
  showLogoutOnly?: boolean;
};

export default function AccessDeniedState({
  title = 'Akses Dibatasi',
  description = 'Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi administrator jika Anda memerlukan akses tambahan.',
  backTo,
  showLogoutOnly = false,
}: AccessDeniedStateProps) {
  const navigate = useNavigate();
  const { data: currentAdmin } = useCurrentAdmin();

  const hasPanelAccess = canAccessAdminPanel(
    currentAdmin,
    ALLOW_DEV_AUTH_BYPASS,
  );
  const targetRoute =
    backTo ?? getFirstAllowedAdminRoute(currentAdmin, ALLOW_DEV_AUTH_BYPASS);

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-1 flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
            <HugeiconsIcon icon={LockKeyIcon} strokeWidth={2} className="size-4" />
          </div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          {!showLogoutOnly && hasPanelAccess && (
            <Button size="sm" onClick={() => navigate(targetRoute, { replace: true })}>
              Kembali ke Halaman yang Diizinkan
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => logout((path) => navigate(path, { replace: true }))}
          >
            <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
            Keluar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
