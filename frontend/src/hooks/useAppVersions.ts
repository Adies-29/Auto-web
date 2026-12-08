import { useQuery } from "@tanstack/react-query";

import mobilImage from "@/assets/img/Mobil 2 belakang.jpg";
import type { AppVersionsData } from "@/types/appVersion";

/**
 * DATA SEMENTARA (mock). Ganti isi `fetchAppVersions` dengan panggilan API
 * ke backend, misalnya:
 *
 *   import { api } from "@/lib/api";
 *   const { data } = await api.get<AppVersionsData>("/app-versions");
 *   return data;
 */
const MOCK_DATA: AppVersionsData = {
  latest: {
    id: "v1.3.0",
    version: "1.3.0",
    releasedAt: "2025-07-15",
    downloadUrl: "#",
  },
  previous: [
    { id: "v1.2.0", version: "1.2.0", releasedAt: "2025-06-12", downloadUrl: "#" },
    { id: "v1.1.0", version: "1.1.0", releasedAt: "2025-05-20", downloadUrl: "#" },
    { id: "v1.0.0", version: "1.0.0", releasedAt: "2025-04-10", downloadUrl: "#" },
  ],
  slides: [
    {
      id: "v1-3-0",
      badge: "Latest Update",
      title: "v1.3.0",
      description: "Now with improved diagnostics and better performance.",
      image: mobilImage,
      ctaLabel: "See What's New",
      ctaUrl: "#",
    },
    {
      id: "live-data",
      badge: "Highlight",
      title: "Live Data",
      description: "Pantau data sensor OBD-II mobil Anda secara real-time.",
      image: mobilImage,
      ctaLabel: "See What's New",
      ctaUrl: "#",
    },
    {
      id: "smart-dtc",
      badge: "Highlight",
      title: "Smart DTC",
      description: "Kode kerusakan dijelaskan dengan bahasa yang mudah dipahami.",
      image: mobilImage,
      ctaLabel: "See What's New",
      ctaUrl: "#",
    },
  ],
};

async function fetchAppVersions(): Promise<AppVersionsData> {
  return MOCK_DATA;
}

export function useAppVersions() {
  return useQuery({
    queryKey: ["app-versions"],
    queryFn: fetchAppVersions,
    staleTime: 5 * 60 * 1000,
  });
}
