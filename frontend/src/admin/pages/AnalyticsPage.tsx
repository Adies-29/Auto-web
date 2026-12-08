import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from 'recharts';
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
import {
  axisDate,
  barConfig,
  buildAnomaliesBarData,
  buildSeverityData,
  buildSourceData,
  severityColor,
  severityConfig,
  sourceConfig,
} from '../constants/overview';
import { useAnalyticsAnomalies } from '../hooks/useOverview';

export default function AnalyticsPage() {
  const { data: analytics } = useAnalyticsAnomalies({ days: 7 });

  const anomaliesBarData = buildAnomaliesBarData(analytics);
  const severityData = buildSeverityData(analytics);
  const sourceData = buildSourceData(analytics);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Pola dan tren anomali armada AUTO.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Anomali per Hari</CardTitle>
          <CardDescription>7 hari terakhir</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barConfig} className="aspect-auto h-64 w-full">
            <BarChart
              accessibilityLayer
              data={anomaliesBarData}
              margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={16}
                tickFormatter={(value: string) => axisDate(value)}
              />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent labelFormatter={(value) => String(value)} />}
              />
              <Bar dataKey="anomalies" fill="var(--color-anomalies)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Anomali per Severity</CardTitle>
            <CardDescription>Distribusi tingkat keparahan</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={severityConfig} className="aspect-auto h-60 w-full">
              <BarChart
                accessibilityLayer
                data={severityData}
                margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={36} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {severityData.map((entry) => (
                    <Cell key={entry.severity} fill={severityColor(entry.severity)} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Anomali per Sumber</CardTitle>
            <CardDescription>Rule engine, ML, dan DTC</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={sourceConfig} className="aspect-auto h-60 w-full">
              <BarChart
                accessibilityLayer
                data={sourceData}
                margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={36} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="#18181b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Kendaraan Berisiko</CardTitle>
          <CardDescription>Dari analitik anomali</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {(analytics?.topAffectedVehicles ?? []).map((vehicle) => (
            <div
              key={vehicle.vehicleId}
              className="flex items-center justify-between text-muted-foreground"
            >
              <span className="font-mono">{vehicle.vehicleId}</span>
              <span className="tabular-nums">{vehicle.alertCount ?? 0} alert</span>
            </div>
          ))}
          {(analytics?.topAffectedVehicles ?? []).length === 0 && (
            <p className="text-muted-foreground">Belum ada data anomali.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
