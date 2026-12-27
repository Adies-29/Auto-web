import { api } from './api';

export type VehicleHealthStatus = 'NORMAL' | 'WARNING' | 'CRITICAL';

export type Alert = {
  id: string;
  vehicleId: string;
  tripId: string;
  source: 'RULE_ENGINE' | 'ML_MODEL' | 'OBD_DTC';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  metricsSnapshot?: Record<string, number | null>;
  isAcknowledged: boolean;
  createdAt: string;
};

export type OverviewStats = {
  totalVehicles: number;
  totalDrivers: number;
  onlineVehicles: number;
  offlineVehicles: number;
  healthBreakdown: {
    normal: number;
    warning: number;
    critical: number;
  };
  activeAlertsCount: number;
  criticalAlertsCount: number;
  unresolvedDtcCount: number;
  pendingMaintenanceCount: number;
  pendingCatalogVehicles: number;
};

export type FleetVehicle = {
  id: string;
  owner?: string;
  plate?: string;
  connectionStatus: 'ONLINE' | 'OFFLINE';
  healthScore: number;
  healthStatus?: VehicleHealthStatus;
  activeAlertsCount?: number;
  unresolvedDtcCount?: number;
};

export type DailyTrendPoint = {
  date: string;
  count?: number;
};

export type TopAffectedVehicle = {
  vehicleId: string;
  alertCount?: number;
};

export type AnalyticsResult = {
  dailyTrend: DailyTrendPoint[];
  bySource: Record<string, number>;
  bySeverity: Record<string, number>;
  topAffectedVehicles: TopAffectedVehicle[];
};

type FleetLiveApiItem = {
  id: string;
  owner?: { name?: string };
  licensePlate?: string;
  connectionStatus: 'ONLINE' | 'OFFLINE';
  healthScore: number;
  healthStatus?: VehicleHealthStatus;
  activeAlertsCount?: number;
  unresolvedDtcCount?: number;
};

type AnalyticsAnomaliesApiResponse = {
  dailyTrend?: Array<{ date: string; total?: number }>;
  bySource?: Record<string, number>;
  bySeverity?: Record<string, number>;
  topAffectedVehicles?: TopAffectedVehicle[];
};

export const getOverview = () =>
  api.get<OverviewStats>('/admin/overview').then((res) => res.data);

export const getFleetLive = (params?: {
  connectionStatus?: string;
  healthStatus?: string;
  search?: string;
}) =>
  api
    .get<FleetLiveApiItem[]>('/admin/fleet-live', { params })
    .then((res) =>
      (res.data ?? []).map((v) => ({
        id: v.id,
        owner: v.owner?.name,
        plate: v.licensePlate,
        connectionStatus: v.connectionStatus,
        healthScore: v.healthScore,
        healthStatus: v.healthStatus,
        activeAlertsCount: v.activeAlertsCount,
        unresolvedDtcCount: v.unresolvedDtcCount,
      }))
    );

export const getAnalyticsAnomalies = (params?: { days?: number }) =>
  api
    .get<AnalyticsAnomaliesApiResponse>('/admin/analytics/anomalies', { params })
    .then((res) => ({
      dailyTrend: (res.data.dailyTrend ?? []).map((item) => ({
        date: item.date,
        count: item.total ?? 0,
      })),
      bySource: res.data.bySource ?? {},
      bySeverity: res.data.bySeverity ?? {},
      topAffectedVehicles: (res.data.topAffectedVehicles ?? []) as TopAffectedVehicle[],
    }));

export const getAlertsRecent = (params?: {
  limit?: number;
  onlyUnacknowledged?: boolean;
}) =>
  api
    .get<Alert[]>('/admin/alerts/recent', { params })
    .then((res) => res.data);

export const acknowledgeAlert = (id: string) =>
  api.patch(`/diagnostics/alerts/${id}/acknowledge`).then((res) => res.data);

export const getVehicleDtc = (
  vehicleId: string,
  params?: { onlyUnresolved?: boolean },
) =>
  api
    .get<Alert[]>(`/diagnostics/vehicles/${vehicleId}/dtc`, { params })
    .then((res) => res.data);

export const resolveDtc = (id: string) =>
  api.patch(`/diagnostics/dtc/${id}/resolve`).then((res) => res.data);
