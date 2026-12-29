import type { ReactNode } from 'react';
import { ALLOW_DEV_AUTH_BYPASS } from '../config/navigation';
import {
  hasAnyPermission,
  hasPermission,
  useCurrentAdmin,
} from '../services/authService';

type PermissionGateProps = {
  require?: string;
  requireAny?: readonly string[];
  fallback?: ReactNode;
  children: ReactNode;
};

export default function PermissionGate({
  require,
  requireAny,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { data: currentAdmin } = useCurrentAdmin();

  if (ALLOW_DEV_AUTH_BYPASS) {
    return <>{children}</>;
  }

  const permissions = currentAdmin?.permissions;
  const meetsSingle = require ? hasPermission(permissions, require) : true;
  const meetsAny =
    requireAny && requireAny.length > 0
      ? hasAnyPermission(permissions, requireAny)
      : true;

  if (!meetsSingle || !meetsAny) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
