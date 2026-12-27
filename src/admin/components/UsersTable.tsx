import { useMemo, useState } from 'react';
import type { User } from '../services/usersService';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

const ROWS_PER_PAGE = 10;

type UsersTableProps = {
  users: User[];
  isLoading?: boolean;
};

export default function UsersTable({ users, isLoading }: UsersTableProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'DRIVER' | 'ALL'>('DRIVER');
  const [page, setPage] = useState(1);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchSearch =
        !keyword ||
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword) ||
        (user.phone ?? '').toLowerCase().includes(keyword);
      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const visibleUsers = filteredUsers.slice(start, start + ROWS_PER_PAGE);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar Pengguna</CardTitle>
            <CardDescription>
              {filteredUsers.length} dari {users.length} pengguna ditampilkan
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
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
                placeholder="Cari nama..."
                className="w-full pl-8 sm:w-64"
              />
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant={roleFilter === 'DRIVER' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setRoleFilter('DRIVER');
                  setPage(1);
                }}
              >
                Driver
              </Button>
              <Button
                variant={roleFilter === 'ALL' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setRoleFilter('ALL');
                  setPage(1);
                }}
              >
                Semua
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telepon</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Tanggal Daftar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Memuat...
                </TableCell>
              </TableRow>
            )}
            {!isLoading && visibleUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Tidak ada pengguna.
                </TableCell>
              </TableRow>
            )}
            {visibleUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell className="text-muted-foreground">{user.email}</TableCell>
                <TableCell className="text-muted-foreground">{user.phone || '-'}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                    {user.role}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground tabular-nums">
                  {new Date(user.createdAt).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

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
              <PaginationLink isActive={p === currentPage} onClick={() => setPage(p)}>
                {p}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              onClick={() => currentPage < totalPages && setPage(currentPage + 1)}
              text="Selanjutnya"
            />
          </PaginationItem>
        </PaginationContent>
      </div>
    </Card>
  );
}
