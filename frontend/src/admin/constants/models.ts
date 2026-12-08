import type { ModelVersion } from '../services/modelsService';

const numberFormat = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
});

const formatDate = (value: string | null) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

export const versionMeta = (version: ModelVersion) =>
  [
    version.accuracy != null
      ? `Akurasi ${numberFormat.format(version.accuracy)}%`
      : null,
    version.trainedAt ? `dilatih ${formatDate(version.trainedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ') || 'Belum ada detail';
