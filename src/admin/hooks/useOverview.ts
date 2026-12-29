import { useQuery } from '@tanstack/react-query';
import * as overviewService from '../services/overviewService';

export const useOverview = (enabled = true) =>
  useQuery({
    queryKey: ['overview', 'stats'],
    queryFn: overviewService.getOverview,
    enabled,
  });

export const useFleetLive = (params?: {
  connectionStatus?: string;
  healthStatus?: string;
  search?: string;
}) =>
  useQuery({
    queryKey: ['overview', 'fleet-live', params],
    queryFn: () => overviewService.getFleetLive(params),
  });

export const useAnalyticsAnomalies = (params?: { days?: number }) =>
  useQuery({
    queryKey: ['overview', 'analytics', params],
    queryFn: () => overviewService.getAnalyticsAnomalies(params),
  });

export const useAlertsRecent = (params?: {
  limit?: number;
  onlyUnacknowledged?: boolean;
}) =>
  useQuery({
    queryKey: ['overview', 'alerts', params],
    queryFn: () => overviewService.getAlertsRecent(params),
  });
