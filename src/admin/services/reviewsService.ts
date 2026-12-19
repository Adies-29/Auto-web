export type DailySentiment = {
  date: string;
  positive: number;
  negative: number;
};

export type ReviewTopic = {
  topic: string;
  count: number;
};

export type ReviewSummary = {
  total: number;
  positive: number;
  negative: number;
  averageRating: number;
  dailyTrend: DailySentiment[];
  topics: ReviewTopic[];
  ratingBreakdown: Record<'1' | '2' | '3' | '4' | '5', number>;
};

const TOPIC_BASE: Array<[string, number]> = [
  ['GPS / navigasi', 84],
  ['Koneksi OBD', 61],
  ['Login / OTP', 47],
  ['Akurasi data', 38],
  ['Force close', 29],
  ['Tampilan / UX', 22],
];

// shortcut: data contoh sampai GET /admin/reviews/summary tersedia di backend.
// Ganti isi getReviewSummary dengan api.get('/admin/reviews/summary', { params }).
const mockSummary = (days: number): ReviewSummary => {
  const dailyTrend: DailySentiment[] = Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    return {
      date: date.toISOString().slice(0, 10),
      positive: 62 + Math.round(12 * Math.sin(i / 3)) + (i % 4),
      negative: 26 + Math.round(7 * Math.cos(i / 4)) + (i % 3),
    };
  });

  const positive = dailyTrend.reduce((sum, day) => sum + day.positive, 0);
  const negative = dailyTrend.reduce((sum, day) => sum + day.negative, 0);
  const total = positive + negative;

  const ratingBreakdown = {
    '1': Math.round(total * 0.12),
    '2': Math.round(total * 0.08),
    '3': Math.round(total * 0.12),
    '4': Math.round(total * 0.22),
    '5': Math.round(total * 0.46),
  };
  ratingBreakdown['5'] +=
    total - Object.values(ratingBreakdown).reduce((sum, n) => sum + n, 0);

  const averageRating =
    Math.round(
      ([5, 4, 3, 2, 1] as const).reduce(
        (sum, star) => sum + star * ratingBreakdown[String(star) as '1' | '2' | '3' | '4' | '5'],
        0,
      ) /
        (total || 1) *
        10,
    ) / 10;

  const topics = TOPIC_BASE.map(([topic, base]) => ({
    topic,
    count: Math.max(1, Math.round((base * negative) / 411)),
  }));

  return {
    total,
    positive,
    negative,
    averageRating,
    dailyTrend,
    topics,
    ratingBreakdown,
  };
};

export const getReviewSummary = (params?: { days?: number }) =>
  Promise.resolve(mockSummary(params?.days ?? 30));
