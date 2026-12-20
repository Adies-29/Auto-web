import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { axisDate, numberFormat } from '../constants/overview';
import {
  rangeDays,
  ratingColors,
  ratingConfig,
  sentimentConfig,
  topicColors,
} from '../constants/reviews';
import { useReviewSummary } from '../hooks/useReviews';

export default function ReviewsPage() {
  const [days, setDays] = useState<number>(30);
  const { data, isLoading, isError, refetch } = useReviewSummary({ days });

  const total = data?.total ?? 0;
  const positive = data?.positive ?? 0;
  const negative = data?.negative ?? 0;
  const percent = (value: number) =>
    total ? Math.round((value / total) * 100) : 0;

  const topics = (data?.topics ?? []).slice(0, 6);
  const maxTopic = topics[0]?.count ?? 1;
  const ratingValue = (star: number) =>
    data?.ratingBreakdown[String(star) as '1' | '2' | '3' | '4' | '5'] ?? 0;
  const ratingData = [5, 4, 3, 2, 1].map((star) => ({
    name: String(star),
    value: ratingValue(star),
    fill: ratingColors[String(star)],
  }));

  const kpis = [
    {
      label: 'Total ulasan',
      value: numberFormat.format(total),
      hint: `${days} hari terakhir`,
    },
    {
      label: 'Sentimen positif',
      value: `${percent(positive)}%`,
      hint: `${numberFormat.format(positive)} ulasan`,
    },
    {
      label: 'Sentimen negatif',
      value: `${percent(negative)}%`,
      hint: `${numberFormat.format(negative)} ulasan`,
    },
    {
      label: 'Rating rata-rata',
      value: numberFormat.format(data?.averageRating ?? 0),
      hint: 'dari seluruh ulasan',
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Ulasan Play Store</h1>
          <p className="text-sm text-muted-foreground">
            Reputasi aplikasi AUTO dari ulasan pengguna.
          </p>
        </div>
        <div className="flex gap-1">
          {rangeDays.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={days === value ? 'default' : 'outline'}
              onClick={() => setDays(value)}
            >
              {value} hari
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </>
      ) : isError ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-3 text-muted-foreground">
            <span>Gagal memuat data ulasan.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : total === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground">
            Belum ada ulasan pada rentang ini.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label} size="sm">
                <CardHeader>
                  <CardDescription>{kpi.label}</CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums">
                    {kpi.value}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  {kpi.hint}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tren sentimen</CardTitle>
              <CardDescription>
                Positif vs negatif per hari · {days} hari terakhir
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={sentimentConfig}
                className="aspect-auto h-72 w-full"
              >
                <AreaChart
                  accessibilityLayer
                  data={data?.dailyTrend ?? []}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillPositive" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-positive)"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-positive)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient id="fillNegative" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-negative)"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-negative)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={24}
                    tickFormatter={(value: string) => axisDate(value)}
                  />
                  <YAxis tickLine={false} axisLine={false} width={36} />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        labelFormatter={(value) => String(value)}
                      />
                    }
                  />
                  <Area
                    dataKey="positive"
                    type="monotone"
                    stroke="var(--color-positive)"
                    fill="url(#fillPositive)"
                    strokeWidth={2}
                  />
                  <Area
                    dataKey="negative"
                    type="monotone"
                    stroke="var(--color-negative)"
                    fill="url(#fillNegative)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Topik keluhan teratas</CardTitle>
                <CardDescription>
                  Dari teks ulasan negatif · {days} hari terakhir
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {topics.length === 0 ? (
                  <p className="text-muted-foreground">
                    Belum ada topik keluhan.
                  </p>
                ) : (
                  topics.map((entry, index) => (
                    <div key={entry.topic}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                        <span className="truncate">
                          {index + 1}. {entry.topic}
                        </span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                          {numberFormat.format(entry.count)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(entry.count / maxTopic) * 100}%`,
                            backgroundColor:
                              topicColors[index % topicColors.length],
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
                <p className="text-xs text-muted-foreground">
                  Topik diekstrak otomatis oleh model AI di backend.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribusi bintang</CardTitle>
                <CardDescription>
                  {numberFormat.format(total)} ulasan · {days} hari terakhir
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <ChartContainer
                  config={ratingConfig}
                  className="mx-auto aspect-square h-44 w-full"
                >
                  <PieChart>
                    <ChartTooltip
                      content={
                        <ChartTooltipContent nameKey="name" hideLabel />
                      }
                    />
                    <Pie
                      data={ratingData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {ratingData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <ul className="flex flex-col gap-1.5">
                  {ratingData.map((entry) => (
                    <li
                      key={entry.name}
                      className="flex items-center justify-between text-muted-foreground"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: entry.fill }}
                        />
                        {entry.name} bintang
                      </span>
                      <span className="tabular-nums">
                        {percent(entry.value)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
