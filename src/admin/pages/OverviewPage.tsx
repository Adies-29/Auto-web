import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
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
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  buildHealthData,
  buildKpis,
  healthConfig,
  numberFormat,
  severityBadgeClass,
} from '../constants/overview';
import { useAlertsRecent, useFleetLive, useOverview } from '../hooks/useOverview';
import FleetTable from '../components/FleetTable';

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

  const healthData = buildHealthData(stats);
  const kpis = buildKpis(stats);

  const kpiCards = kpis.map((kpi) => {
    const cardContent = (
      <Card
        size="sm"
        className={
          kpi.to
            ? 'h-full transition-colors hover:bg-muted/30 hover:ring-foreground/20'
            : 'h-full'
        }
      >
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5">
            <HugeiconsIcon icon={kpi.icon} strokeWidth={2} className="size-3.5 shrink-0" />
            <span className="truncate">{kpi.label}</span>
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums">
            {kpi.value}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-1.5 text-muted-foreground">
          {kpi.hint}
        </CardContent>
      </Card>
    );

    if (kpi.to) {
      return (
        <Link
          key={kpi.label}
          to={kpi.to}
          className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {cardContent}
        </Link>
      );
    }

    return <div key={kpi.label}>{cardContent}</div>;
  });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan armada AUTO hari ini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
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

      <FleetTable fleet={fleet ?? []} />
    </div>
  );
}
