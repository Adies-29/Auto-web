import type { ChartConfig } from '@/components/ui/chart';

export const sentimentColors = {
  positive: '#16a34a',
  negative: '#dc2626',
};

export const sentimentConfig: ChartConfig = {
  positive: { label: 'Positif', color: sentimentColors.positive },
  negative: { label: 'Negatif', color: sentimentColors.negative },
};

export const topicColors = [
  '#dc2626',
  '#3f3f46',
  '#52525b',
  '#71717a',
  '#a1a1aa',
  '#d4d4d8',
];

export const ratingColors: Record<string, string> = {
  '5': '#16a34a',
  '4': '#4ade80',
  '3': '#a1a1aa',
  '2': '#fb923c',
  '1': '#dc2626',
};

export const ratingConfig: ChartConfig = {
  '5': { label: '5 bintang', color: ratingColors['5'] },
  '4': { label: '4 bintang', color: ratingColors['4'] },
  '3': { label: '3 bintang', color: ratingColors['3'] },
  '2': { label: '2 bintang', color: ratingColors['2'] },
  '1': { label: '1 bintang', color: ratingColors['1'] },
};

export const rangeDays = [7, 30, 90] as const;
