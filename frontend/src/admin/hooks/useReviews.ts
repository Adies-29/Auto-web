import { useQuery } from '@tanstack/react-query';
import * as reviewsService from '../services/reviewsService';

export const useReviewSummary = (params?: { days?: number }) =>
  useQuery({
    queryKey: ['reviews', 'summary', params],
    queryFn: () => reviewsService.getReviewSummary(params),
  });
