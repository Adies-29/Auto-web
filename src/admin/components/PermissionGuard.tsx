import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ALLOW_DEV_AUTH_BYPASS,
  getFirstAllowedAdminRoute,
} from '../config/navigation';
import {
  canAccessAdminPanel,
  hasAnyPermission,
  useCurrentAdmin,
} from '../services/authService';
import AccessDeniedState from './AccessDeniedState';

type PermissionGuardProps = {
  requireAny?: readonly string[];
  redirectOnIndex?: boolean;
  children: ReactNode;
};

export default function PermissionGuard({
  requireAny,
  redirectOnIndex = false,
  children,
}: PermissionGuardProps) {
  const { data: currentAdmin, isLoading, isFetching } = useCurrentAdmin();

  if (ALLOW_DEV_AUTH_BYPASS) {
    return <>{children}</>;
  }

  if (!currentAdmin && (isLoading || isFetching)) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!currentAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!canAccessAdminPanel(currentAdmin, false)) {
    return (
      <AccessDeniedState
        title="Tidak Ada Akses Panel"
        description="Akun Anda tidak memiliki izin untuk mengakses panel admin AUTO."
        showLogoutOnly
      />
    );
  }

  const allowed =
    !requireAny ||
    requireAny.length === 0 ||
    hasAnyPermission(currentAdmin.permissions, requireAny);

  if (!allowed) {
    if (redirectOnIndex) {
      const firstAllowed = getFirstAllowedAdminRoute(currentAdmin, false);
      if (firstAllowed !== '/admin') {
        return <Navigate to={firstAllowed} replace />;
      }
    }
    return <AccessDeniedState />;
  }

  return <>{children}</>;
}
