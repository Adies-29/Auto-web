import { useMemo, useState } from 'react';
import {
  Delete01Icon,
  Edit02Icon,
  Search01Icon,
  ShieldKeyIcon,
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
import { Input } from '@/components/ui/input';
import {
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { User } from '../services/usersService';

const ROWS_PER_PAGE = 10;

const FILTER_SELECT_CLASS =
  'h-7 rounded-md border border-input bg-input/20 px-2 py-0.5 text-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30';

type UsersTableProps = {
  users: User[];
  roleOptions: string[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  currentUserId?: string;
  canEdit: boolean;
  canManage: boolean;
  canDelete: boolean;
  isStatusMutating: boolean;
  onRetry: () => void;
  onEdit: (user: User) => void;
  onManageRoles: (user: User) => void;
  onRequestDeactivate: (user: User) => void;
  onActivate: (user: User) => void;
  onRequestDelete: (user: User) => void;
};

export default function UsersTable({
  users,
  roleOptions,
  isLoading,
  isError,
  errorMessage,
  currentUserId,
  canEdit,
  canManage,
  canDelete,
  isStatusMutating,
  onRetry,
  onEdit,
  onManageRoles,
  onRequestDeactivate,
  onActivate,
  onRequestDelete,
}: UsersTableProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [page, setPage] = useState(1);

  const hasAnyAction = canEdit || canManage || canDelete;

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users.filter((user) => {
      const userRoles = user.roles ?? [];
      const matchRole =
        roleFilter === 'ALL' ||
        (roleFilter === 'NONE'
          ? userRoles.length === 0
          : userRoles.includes(roleFilter));
      const isUserActive = user.isActive !== false;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' ? isUserActive : !isUserActive);
      const matchSearch =
        !keyword ||
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword) ||
        (user.phone ?? '').toLowerCase().includes(keyword);
      return matchRole && matchStatus && matchSearch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const visibleUsers = filteredUsers.slice(start, start + ROWS_PER_PAGE);

  const resetFilters = () => {
    setSearch('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setPage(1);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Daftar Pengguna</CardTitle>
              <CardDescription>
                {filteredUsers.length} dari {users.length} ditampilkan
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
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama, email, telepon..."
                aria-label="Cari pengguna"
                className="w-full pl-8 sm:w-64"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Role RBAC"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className={FILTER_SELECT_CLASS}
            >
              <option value="ALL">Semua Role</option>
              {roleOptions.map((roleName) => (
                <option key={roleName} value={roleName}>
                  {roleName}
                </option>
              ))}
              <option value="NONE">Tanpa Role</option>
            </select>

            <select
              aria-label="Filter Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE');
                setPage(1);
              }}
              className={FILTER_SELECT_CLASS}
            >
              <option value="ALL">Semua Status</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-start gap-3 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>{errorMessage ?? 'Gagal memuat daftar pengguna.'}</span>
            <Button size="sm" variant="outline" onClick={onRetry}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pengguna</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Kendaraan</TableHead>
                <TableHead>Status</TableHead>
                {hasAnyAction && <TableHead className="text-right">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={hasAnyAction ? 6 : 5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    <p>
                      {users.length === 0
                        ? 'Belum ada pengguna terdaftar.'
                        : 'Tidak ada pengguna yang cocok dengan filter.'}
                    </p>
                    {users.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={resetFilters}
                      >
                        Reset filter
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                visibleUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const isUserActive = user.isActive !== false;
                  const userRoles = user.roles ?? [];

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-medium text-foreground">
                          <span>{user.name}</span>
                          {isSelf && (
                            <Badge variant="secondary">Anda</Badge>
                          )}
                        </div>
                        <div className="text-muted-foreground">{user.email}</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {user.phone || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1">
                          {userRoles.length > 0 ? (
                            userRoles.map((roleName) => (
                              <Badge
                                key={roleName}
                                variant="outline"
                                className="font-mono"
                              >
                                {roleName}
                              </Badge>
                            ))
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-muted-foreground"
                            >
                              Tanpa role
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">
                        {user._count?.vehicles ?? 0}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            isUserActive
                              ? 'bg-emerald-600/10 text-emerald-700'
                              : 'bg-muted text-muted-foreground'
                          }
                        >
                          {isUserActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TableCell>
                      {hasAnyAction && (
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            {canEdit && (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => onEdit(user)}
                                title="Edit profil pengguna"
                              >
                                <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
                                Edit
                              </Button>
                            )}
                            {canManage && (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => onManageRoles(user)}
                                title="Kelola multi-role RBAC"
                              >
                                <HugeiconsIcon icon={ShieldKeyIcon} strokeWidth={2} />
                                Role
                              </Button>
                            )}
                            {canManage &&
                              (isUserActive ? (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  disabled={isStatusMutating || isSelf}
                                  title={
                                    isSelf
                                      ? 'Tidak dapat menonaktifkan akun sendiri.'
                                      : 'Nonaktifkan akun pengguna'
                                  }
                                  onClick={() => onRequestDeactivate(user)}
                                >
                                  Nonaktifkan
                                </Button>
                              ) : (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  disabled={isStatusMutating}
                                  title="Aktifkan kembali akun pengguna"
                                  onClick={() => onActivate(user)}
                                >
                                  Aktifkan
                                </Button>
                              ))}
                            {canDelete && (
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                disabled={isStatusMutating || isSelf}
                                aria-label={`Hapus pengguna ${user.name}`}
                                title={
                                  isSelf
                                    ? 'Tidak dapat menghapus akun sendiri.'
                                    : 'Hapus pengguna'
                                }
                                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                                onClick={() => onRequestDelete(user)}
                              >
                                <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {!isLoading && !isError && filteredUsers.length > ROWS_PER_PAGE && (
        <div className="flex items-center justify-center p-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => currentPage > 1 && setPage(currentPage - 1)}
                text="Sebelumnya"
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  isActive={p === currentPage}
                  onClick={() => setPage(p)}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  currentPage < totalPages && setPage(currentPage + 1)
                }
                text="Selanjutnya"
              />
            </PaginationItem>
          </PaginationContent>
        </div>
      )}
    </Card>
  );
}
