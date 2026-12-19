import { useMemo, useState } from 'react';
import type { FleetVehicle } from '../services/overviewService';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

const connectionOptions = [
  ['ALL', 'Semua'],
  ['ONLINE', 'Online'],
  ['OFFLINE', 'Offline'],
] as const;

const healthOptions = [
  ['ALL', 'Semua'],
  ['NORMAL', 'Normal'],
  ['WARNING', 'Warning'],
  ['CRITICAL', 'Critical'],
] as const;

type FleetTableProps = {
  fleet: FleetVehicle[];
};

export default function FleetTable({ fleet }: FleetTableProps) {
  const [search, setSearch] = useState('');
  const [connection, setConnection] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [health, setHealth] = useState<'ALL' | 'NORMAL' | 'WARNING' | 'CRITICAL'>('ALL');

  const filteredFleet = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return fleet.filter((vehicle) => {
      const matchConnection = connection === 'ALL' || vehicle.connectionStatus === connection;
      const matchHealth = health === 'ALL' || vehicle.healthStatus === health;
      const matchSearch =
        !keyword ||
        (vehicle.owner ?? '').toLowerCase().includes(keyword) ||
        (vehicle.plate ?? '').toLowerCase().includes(keyword);
      return matchConnection && matchHealth && matchSearch;
    });
  }, [fleet, search, connection, health]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Daftar Kendaraan</CardTitle>
              <CardDescription>
                {filteredFleet.length} dari {fleet.length} kendaraan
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
                placeholder="Cari..."
                className="w-full pl-8 sm:w-64"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-1">
              <span className="mr-1 text-xs text-muted-foreground">Koneksi</span>
              {connectionOptions.map(([value, label]) => (
                <Button
                  key={value}
                  size="sm"
                  variant={connection === value ? 'default' : 'outline'}
                  onClick={() => setConnection(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <span className="mr-1 text-xs text-muted-foreground">Kesehatan</span>
              {healthOptions.map(([value, label]) => (
                <Button
                  key={value}
                  size="sm"
                  variant={health === value ? 'default' : 'outline'}
                  onClick={() => setHealth(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kendaraan</TableHead>
              <TableHead>Koneksi</TableHead>
              <TableHead>Health Score</TableHead>
              <TableHead>Alert Aktif</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFleet.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Tidak ada kendaraan yang cocok.
                </TableCell>
              </TableRow>
            )}
            {filteredFleet.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell>
                  <div className="font-medium">{vehicle.owner ?? 'Tidak diketahui'}</div>
                  <div className="font-mono text-muted-foreground">{vehicle.plate ?? vehicle.id}</div>
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        'size-1.5 rounded-full',
                        vehicle.connectionStatus === 'ONLINE'
                          ? 'bg-emerald-500'
                          : 'bg-muted-foreground/40',
                      )}
                    />
                    {vehicle.connectionStatus === 'ONLINE' ? 'Online' : 'Offline'}
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">{vehicle.healthScore ?? '—'}</TableCell>
                <TableCell className="tabular-nums">{vehicle.activeAlertsCount ?? 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="text-muted-foreground">
        Menampilkan {filteredFleet.length} dari {fleet.length} kendaraan
      </CardFooter>
    </Card>
  );
}
