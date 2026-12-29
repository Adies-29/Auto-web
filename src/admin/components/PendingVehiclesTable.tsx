import { useMemo, useState } from 'react';
import {
  CheckmarkCircle02Icon,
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
import type { PendingVehicle } from '../services/vehicleCatalogService';

type PendingVehiclesTableProps = {
  vehicles: PendingVehicle[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onResolve: (vehicle: PendingVehicle) => void;
  canManage?: boolean;
};

function VinBadgeCell({ vin }: { vin: string | null }) {
  const cleaned = vin?.trim().toUpperCase();
  if (!cleaned) {
    return <span className="text-muted-foreground">Tanpa VIN</span>;
  }

  const prefix = cleaned.slice(0, 8);
  const suffix = cleaned.slice(8);
  return (
    <code className="inline-flex items-center rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
      <span className="rounded bg-amber-500/20 px-0.5 font-semibold text-foreground">
        {prefix}
      </span>
      {suffix && <span className="text-muted-foreground">{suffix}</span>}
    </code>
  );
}

export default function PendingVehiclesTable({
  vehicles,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onResolve,
  canManage = true,
}: PendingVehiclesTableProps) {
  const [search, setSearch] = useState('');

  const filteredVehicles = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return vehicles;
    return vehicles.filter((v) =>
      `${v.vin ?? ''} ${v.licensePlate} ${v.brand} ${v.model} ${v.owner?.name ?? ''} ${v.owner?.email ?? ''}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [vehicles, search]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Antrean Verifikasi VIN (PENDING_CATALOG)</CardTitle>
            <CardDescription>
              {filteredVehicles.length} dari {vehicles.length} kendaraan
              menunggu pemetaan admin ke katalog resmi.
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari VIN, plat, pemilik..."
              className="w-full pl-8 sm:w-64"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-44 w-full" />
        ) : isError ? (
          <div className="flex flex-col items-start gap-3 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              {errorMessage ?? 'Gagal memuat antrean verifikasi kendaraan.'}
            </span>
            <Button size="sm" variant="outline" onClick={onRetry}>
              Coba lagi
            </Button>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed py-10 text-center">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              strokeWidth={2}
              className="size-7 text-emerald-600"
            />
            <p className="text-sm font-medium text-foreground">
              Antrean verifikasi kosong
            </p>
            <p className="text-xs text-muted-foreground">
              Semua kendaraan telah terverifikasi pada katalog resmi.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode VIN</TableHead>
                <TableHead>Plat Nomor</TableHead>
                <TableHead>Snapshot Awal</TableHead>
                <TableHead>Pemilik</TableHead>
                <TableHead>Tanggal Daftar</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVehicles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Tidak ada kendaraan pending yang cocok dengan pencarian.
                  </TableCell>
                </TableRow>
              ) : (
                filteredVehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell>
                      <VinBadgeCell vin={vehicle.vin} />
                    </TableCell>
                    <TableCell className="font-mono font-medium">
                      {vehicle.licensePlate}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {vehicle.brand} {vehicle.model}
                      </div>
                      <div className="text-muted-foreground">
                        Tahun {vehicle.year}
                        {vehicle.engineCapacityCc != null
                          ? ` • ${vehicle.engineCapacityCc} cc`
                          : ''}
                      </div>
                    </TableCell>
                    <TableCell>
                      {vehicle.owner ? (
                        <div>
                          <div className="font-medium text-foreground">
                            {vehicle.owner.name}
                          </div>
                          <div className="text-muted-foreground">
                            {vehicle.owner.email}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {new Date(vehicle.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-300">
                          PENDING
                        </Badge>
                        {canManage && (
                          <Button
                            size="xs"
                            onClick={() => onResolve(vehicle)}
                          >
                            Petakan & Verifikasi
                          </Button>
                        )}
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
  );
}
