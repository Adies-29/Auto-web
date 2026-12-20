/** Warna latar halaman landing (abu-abu terang / hitam pekat saat dark). */
export const pageBg = "bg-[#eeeef2] dark:bg-neutral-950";

/** Permukaan "glass / soft" untuk kartu besar. */
export const neuSurface =
  "bg-white/60 backdrop-blur-xl border border-white/70 shadow-[0_16px_40px_-16px_rgba(15,15,25,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] dark:bg-white/5 dark:border-white/10 dark:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]";

/** Tombol / pill kecil dengan efek timbul. */
export const neuPill =
  "bg-white/70 text-foreground border border-white/80 shadow-[0_8px_20px_-8px_rgba(15,15,25,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white dark:bg-white/10 dark:border-white/10 dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:bg-white/15";

/**
 * Overlay pudar di atas foto: atas -> bawah di mobile,
 * kiri -> kanan di layar md ke atas, supaya teks tetap terbaca.
 */
export const fadeOverlay =
  "bg-gradient-to-b from-[#eeeef2]/95 to-transparent md:bg-gradient-to-r md:from-[#eeeef2]/95 dark:from-neutral-950/95";
