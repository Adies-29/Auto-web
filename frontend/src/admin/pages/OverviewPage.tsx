import { useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons/core-free-icons';
import { Cell, Pie, PieChart } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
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
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  buildHealthData,
  buildKpis,
  healthConfig,
  numberFormat,
  severityBadgeClass,
} from '../constants/overview';
import { useAlertsRecent, useFleetLive, useOverview } from '../hooks/useOverview';

const formatAlertTime = (value: string) =>
  new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function OverviewPage() {
  const { data: stats } = useOverview();
  const { data: fleet } = useFleetLive();
  const { data: alerts } = useAlertsRecent({ limit: 10 });

  const [search, setSearch] = useState('');
  const [connection, setConnection] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [health, setHealth] = useState<'ALL' | 'NORMAL' | 'WARNING' | 'CRITICAL'>('ALL');

  const filteredFleet = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (fleet ?? []).filter((vehicle) => {
      const matchConnection = connection === 'ALL' || vehicle.connectionStatus === connection;
      const matchHealth = health === 'ALL' || vehicle.healthStatus === health;
      const matchSearch =
        !keyword ||
        (vehicle.owner ?? '').toLowerCase().includes(keyword) ||
        (vehicle.plate ?? '').toLowerCase().includes(keyword);
      return matchConnection && matchHealth && matchSearch;
    });
  }, [fleet, search, connection, health]);

  const healthData = buildHealthData(stats);
  const kpis = buildKpis(stats);

  const kpiCards = kpis.map((kpi) => (
    <Card key={kpi.label} size="sm">
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <HugeiconsIcon icon={kpi.icon} strokeWidth={2} className="size-3.5" />
          {kpi.label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          {kpi.value}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-1.5 text-muted-foreground">
        {kpi.hint}
      </CardContent>
    </Card>
  ));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan armada AUTO hari ini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpiCards}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Kondisi Kesehatan Kendaraan</CardTitle>
            <CardDescription>
              {numberFormat.format(stats?.totalVehicles ?? 0)} kendaraan dipantau
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ChartContainer config={healthConfig} className="mx-auto aspect-square h-44 w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
                <Pie
                  data={healthData}
                  dataKey="value"
                  nameKey="status"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {healthData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={
                        entry.status === 'Critical'
                          ? '#dc2626'
                          : entry.status === 'Warning'
                            ? '#eab308'
                            : '#18181b'
                      }
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="flex flex-col gap-1.5">
              {healthData.map((entry) => (
                <li
                  key={entry.status}
                  className="flex items-center justify-between text-muted-foreground"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{
                        backgroundColor:
                          entry.status === 'Critical'
                            ? '#dc2626'
                            : entry.status === 'Warning'
                              ? '#eab308'
                              : '#18181b',
                      }}
                    />
                    {entry.status}
                  </span>
                  <span className="tabular-nums">{entry.value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Alert Terbaru</CardTitle>
            <CardDescription>10 alert terakhir lintas armada</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {(alerts ?? []).map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-3 border-b pb-2 last:border-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{alert.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {alert.description}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge className={severityBadgeClass(alert.severity)}>
                    {alert.severity}
                  </Badge>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {formatAlertTime(alert.createdAt)}
                  </span>
                </div>
              </div>
            ))}
            {(alerts ?? []).length === 0 && (
              <p className="text-muted-foreground">Belum ada alert.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Daftar Kendaraan</CardTitle>
                <CardDescription>
                  {filteredFleet.length} dari {fleet?.length ?? 0} kendaraan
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
                {([
                  ['ALL', 'Semua'],
                  ['ONLINE', 'Online'],
                  ['OFFLINE', 'Offline'],
                ] as const).map(([value, label]) => (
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
                {([
                  ['ALL', 'Semua'],
                  ['NORMAL', 'Normal'],
                  ['WARNING', 'Warning'],
                  ['CRITICAL', 'Critical'],
                ] as const).map(([value, label]) => (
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
          Menampilkan {filteredFleet.length} dari {fleet?.length ?? 0} kendaraan
        </CardFooter>
      </Card>
    </div>
  );
}
