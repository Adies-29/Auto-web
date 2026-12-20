import type { ChartConfig } from '@/components/ui/chart';
import {
  Activity01Icon,
  Alert02Icon,
  Car01Icon,
  Clock01Icon,
  EngineIcon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';
import type { AnalyticsResult, OverviewStats } from '../services/overviewService';

export const numberFormat = new Intl.NumberFormat('id-ID');

export const axisDate = (value: string) => value.split('-').slice(1).join('-');

export const barConfig: ChartConfig = {
  anomalies: { label: 'Anomali', color: '#18181b' },
};

export const healthConfig: ChartConfig = {
  status: { label: 'Kendaraan', color: '#18181b' },
};

export type OverviewKpi = {
  label: string;
  value: string;
  hint: string;
  icon: typeof Car01Icon;
  to?: string;
};

export const buildKpis = (stats?: OverviewStats): OverviewKpi[] => [
  {
    label: 'Kendaraan Terdaftar',
    value: numberFormat.format(stats?.totalVehicles ?? 0),
    hint: `${numberFormat.format(stats?.totalDrivers ?? 0)} driver terdaftar`,
    icon: Car01Icon,
  },
  {
    label: 'Kendaraan Online',
    value: numberFormat.format(stats?.onlineVehicles ?? 0),
    hint: `${numberFormat.format(stats?.offlineVehicles ?? 0)} offline`,
    icon: Activity01Icon,
  },
  {
    label: 'Alert Aktif',
    value: numberFormat.format(stats?.activeAlertsCount ?? 0),
    hint: `${numberFormat.format(stats?.criticalAlertsCount ?? 0)} critical`,
    icon: Alert02Icon,
  },
  {
    label: 'DTC Belum Selesai',
    value: numberFormat.format(stats?.unresolvedDtcCount ?? 0),
    hint: 'Kode error ECU belum diperbaiki',
    icon: EngineIcon,
  },
  {
    label: 'Perawatan Tertunda',
    value: numberFormat.format(stats?.pendingMaintenanceCount ?? 0),
    hint: 'Tiket perawatan menunggu',
    icon: Wrench01Icon,
  },
  {
    label: 'Antrean Katalog VIN',
    value: numberFormat.format(stats?.pendingCatalogVehicles ?? 0),
    hint:
      (stats?.pendingCatalogVehicles ?? 0) > 0
        ? 'Klik untuk verifikasi katalog'
        : 'Semua kendaraan terverifikasi',
    icon: Clock01Icon,
    to: '/admin/vehicle-catalog?tab=pending',
  },
];

export const buildHealthData = (stats?: OverviewStats) => [
  { status: 'Normal', value: stats?.healthBreakdown.normal ?? 0 },
  { status: 'Warning', value: stats?.healthBreakdown.warning ?? 0 },
  { status: 'Critical', value: stats?.healthBreakdown.critical ?? 0 },
];

export const buildAnomaliesBarData = (analytics?: AnalyticsResult) =>
  (analytics?.dailyTrend ?? []).map((item) => ({
    date: item.date,
    anomalies: item.count ?? 0,
  }));

export const severityConfig: ChartConfig = {
  count: { label: 'Anomali', color: '#18181b' },
};

export const sourceConfig: ChartConfig = {
  count: { label: 'Anomali', color: '#18181b' },
};

const SEVERITY_ORDER = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
const SOURCE_ORDER = ['RULE_ENGINE', 'ML_MODEL', 'OBD_DTC'] as const;

const SEVERITY_LABEL: Record<string, string> = {
  LOW: 'Rendah',
  MEDIUM: 'Sedang',
  HIGH: 'Tinggi',
  CRITICAL: 'Kritis',
};

const SOURCE_LABEL: Record<string, string> = {
  RULE_ENGINE: 'Rule Engine',
  ML_MODEL: 'ML Model',
  OBD_DTC: 'OBD DTC',
};

export const severityColor = (severity: string) =>
  ({
    LOW: '#94a3b8',
    MEDIUM: '#eab308',
    HIGH: '#f97316',
    CRITICAL: '#dc2626',
  })[severity] ?? '#18181b';

export const severityBadgeClass = (severity: string) =>
  ({
    LOW: 'bg-slate-100 text-slate-600',
    MEDIUM: 'bg-yellow-100 text-yellow-800',
    HIGH: 'bg-orange-100 text-orange-700',
    CRITICAL: 'bg-red-100 text-red-700',
  })[severity] ?? '';

export const buildSeverityData = (analytics?: AnalyticsResult) =>
  SEVERITY_ORDER.map((severity) => ({
    label: SEVERITY_LABEL[severity],
    severity,
    count: analytics?.bySeverity?.[severity] ?? 0,
  }));

export const buildSourceData = (analytics?: AnalyticsResult) =>
  SOURCE_ORDER.map((source) => ({
    label: SOURCE_LABEL[source],
    source,
    count: analytics?.bySource?.[source] ?? 0,
  }));
