export interface AppVersion {
  id: string;
  /** Tanpa prefix "v", contoh: "1.2.0" */
  version: string;
  /** ISO date, contoh: "2025-06-12" */
  releasedAt: string;
  downloadUrl: string;
}

export interface UpdateSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface AppVersionsData {
  latest: AppVersion;
  previous: AppVersion[];
  slides: UpdateSlide[];
}
