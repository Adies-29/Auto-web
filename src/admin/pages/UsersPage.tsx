import { useMemo } from 'react';
import { useUsers } from '../hooks/useUsers';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { UserGroupIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import UsersTable from '../components/UsersTable';

export default function UsersPage() {
  const { data: users, isLoading } = useUsers({ role: 'DRIVER' });

  const stats = useMemo(() => {
    const total = users?.length ?? 0;
    return { total };
  }, [users]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Pengguna</h1>
          <p className="text-sm text-muted-foreground">
            Daftar driver yang terdaftar via aplikasi mobile AUTO.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} className="size-3.5" />
              Total Driver
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {stats.total}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Terdaftar via aplikasi mobile
          </CardContent>
        </Card>
      </div>

      <UsersTable users={users ?? []} isLoading={isLoading} />
    </div>
  );
}
