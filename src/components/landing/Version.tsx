import { useEffect, useRef, type CSSProperties } from "react";

import { formatDate } from "@/lib/formatDate";
import type { AppVersion } from "@/types/appVersion";

/* -------------------------------------------------------------------------- */
/*  Video background (Cloudinary)                                              */
/* -------------------------------------------------------------------------- */

const CLOUD_NAME = "ppd2cqj8";
const VIDEO_ID = "Porsche_992_GT3_RS_Nightdrive___4K_Cinematic_1080p";
const VIDEO_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`;
/** Video asli 4K terlalu berat untuk background, jadi dikecilkan ke lebar 1920. */
const VIDEO_TRANSFORM = "c_limit,w_1920,q_auto";

const VIDEO_POSTER = `${VIDEO_BASE}/so_0,${VIDEO_TRANSFORM}/${VIDEO_ID}.jpg`;
const VIDEO_SOURCES = [
  { src: `${VIDEO_BASE}/${VIDEO_TRANSFORM}/${VIDEO_ID}.mp4`, type: "video/mp4" },
  { src: `${VIDEO_BASE}/${VIDEO_TRANSFORM}/${VIDEO_ID}.webm`, type: "video/webm" },
  // cadangan terakhir: file asli tanpa transformasi
  { src: `${VIDEO_BASE}/${VIDEO_ID}.mp4`, type: "video/mp4" },
];

const PLAYBACK: { start: string | number; end: string | number | null } = {
  start: "0:14",
  end: "0:43",
};

function toSeconds(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return value;
  const parts = value.split(":").map(Number);
  if (parts.length === 0 || parts.some((n) => Number.isNaN(n))) return null;
  return parts.reduce((total, n) => total * 60 + n, 0);
}

/* ---- Fade atas & bawah ---------------------------------------------------- */

/** Panjang zona fade. */
const FADE_REM = 14;
/** Berapa rem zona fade menjorok KELUAR dari kotak konten (menimpa area kosong section tetangga). */
const OVERLAP_REM = 6;
const FADE_STEPS = 16;

/** Kurva halus tanpa "patahan" di kedua ujung (kemiringan 0 di awal & akhir). */
const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function buildFadeMask(): string {
  const stops: string[] = [];
  for (let i = 0; i <= FADE_STEPS; i++) {
    const t = i / FADE_STEPS;
    stops.push(
      `rgba(0,0,0,${smootherstep(t).toFixed(3)}) ${(FADE_REM * t).toFixed(3)}rem`,
    );
  }
  for (let i = 0; i <= FADE_STEPS; i++) {
    const t = i / FADE_STEPS;
    stops.push(
      `rgba(0,0,0,${(1 - smootherstep(t)).toFixed(3)}) calc(100% - ${(FADE_REM * (1 - t)).toFixed(3)}rem)`,
    );
  }
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
}

const FADE_MASK = buildFadeMask();
const videoWrapperStyle: CSSProperties = {
  top: `-${OVERLAP_REM}rem`,
  bottom: `-${OVERLAP_REM}rem`,
  maskImage: FADE_MASK,
  WebkitMaskImage: FADE_MASK,
};

function VersionVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Pengguna memilih "reduce motion": tampilkan poster saja, jangan putar.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      return;
    }

    let raf = 0;

    /** Rentang putar yang valid, disesuaikan dengan durasi video sebenarnya. */
    const getRange = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : Infinity;
      let start = toSeconds(PLAYBACK.start) ?? 0;
      let end = toSeconds(PLAYBACK.end) ?? duration;
      if (start >= duration) start = 0;
      end = Math.min(end, duration);
      if (end <= start) end = duration;
      return { start, end };
    };

    // Dicek tiap frame (bukan `timeupdate`, yang hanya ~4x/detik) supaya loop presisi.
    const tick = () => {
      const { start, end } = getRange();
      if (video.currentTime >= end - 0.05 || video.currentTime < start - 0.5) {
        video.currentTime = start;
      }
      raf = requestAnimationFrame(tick);
    };

    const onPlay = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const onPause = () => cancelAnimationFrame(raf);
    const onLoaded = () => {
      video.currentTime = getRange().start;
    };
    // Jika `end` = akhir video, loop terjadi lewat event `ended`
    const onEnded = () => {
      video.currentTime = getRange().start;
      void video.play().catch(() => {});
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("ended", onEnded);
    if (video.readyState >= 1) onLoaded();

    // Hemat baterai/CPU: hanya diputar saat section terlihat di layar.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(video);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("ended", onEnded);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={videoWrapperStyle}
      className="pointer-events-none absolute left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden bg-neutral-950"
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        poster={VIDEO_POSTER}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        tabIndex={-1}
      >
        {VIDEO_SOURCES.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>
      {/* Peredam tipis; keterbacaan teks dibantu SoftHalo di tiap blok */}
      <div className="absolute inset-0 bg-black/35" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Komponen                                                                   */
/* -------------------------------------------------------------------------- */

function DownloadIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      className={className}
    >
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
    </svg>
  );
}

/** Area agak gelap & kabur tanpa tepi tegas: teks terbaca tanpa kotak/card. */


function SoftHalo() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-10 -inset-y-8 "
    />
  );
}

interface VersionProps {
  latest?: AppVersion;
  previous: AppVersion[];
  isLoading: boolean;
}

export function Version({ latest, previous, isLoading }: VersionProps) {
  return (
    <div className="relative isolate text-white">
      <VersionVideo />

      {/* py-36 (9rem) >= FADE_REM - OVERLAP_REM (8rem): konten selalu berada di bagian video yang solid */}
      <div className="mx-auto max-w-7xl py-36">
        <div className="mx-auto max-w-2xl text-center [text-shadow:0_2px_20px_rgba(0,0,0,0.45)]">
          <h2 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
            Version
          </h2>
        </div>

        <div className="mt-12 lg:mt-16">
          {isLoading ? (
            <VersionSkeleton />
          ) : latest ? (
            <div className="grid gap-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-24">
              {/* Versi terbaru: judul bergaya film, langsung di atas video */}
              <div className="relative text-center">
                <SoftHalo />
                <div className="relative">
                  <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-white/75">
                    <span className="relative flex size-2">
                    </span>
                    VERSI TERBARU
                  </p>

                  <h3 className="mt-6 font-serif text-[5.5rem] font-normal leading-[0.9] tracking-tighter text-white [text-shadow:0_10px_50px_rgba(0,0,0,0.5)] sm:text-[8rem] lg:text-[9rem]">
                    <span className="text-white/55">v</span>
                    {latest.version}
                  </h3>

                  <p className="mt-6 flex items-center justify-center gap-4 text-sm text-white/75">
                    <span aria-hidden="true" className="h-px w-10 bg-white/35" />
                    Dirilis {formatDate(latest.releasedAt)}
                    <span aria-hidden="true" className="h-px w-10 bg-white/35" />
                  </p>

                  <a
                    href={latest.downloadUrl}
                    download
                    className="group mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-white px-7 text-sm font-semibold text-neutral-950 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] transition-colors hover:bg-neutral-200"
                  >
                    <DownloadIcon className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                    Download v{latest.version}
                  </a>
                </div>
              </div>

              {/* Versi sebelumnya: garis waktu rilis, tanpa card dan tanpa garis pemisah */}
              <div className="relative">
                <SoftHalo />
                <div className="relative [text-shadow:0_2px_20px_rgba(0,0,0,0.45)]">
                  <div className="flex items-baseline justify-between gap-4 pb-6">
                    <h3 className="font-serif text-2xl font-normal tracking-tight sm:text-3xl">
                      Versi sebelumnya
                    </h3>
                    <span className="text-xs text-white/65">
                      {previous.length} rilis
                    </span>
                  </div>

                  {previous.length > 0 ? (
                    <ol className="relative pl-9">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 left-[7px] top-4 w-px bg-gradient-to-b from-white/70 via-white/30 to-transparent"
                      />
                      {previous.map((version) => (
                        <li key={version.id}>
                          <a
                            href={version.downloadUrl}
                            download
                            aria-label={`Unduh v${version.version}`}
                            className="group relative flex items-center justify-between gap-6 py-5 sm:py-6"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute -left-9 top-1/2 size-[15px] -translate-y-1/2 rounded-full border border-white/70 bg-black/30 transition-colors duration-300 group-hover:bg-white"
                            />
                            <span className="transition-transform duration-300 group-hover:translate-x-1">
                              <span className="block font-serif text-3xl tracking-tight text-white/85 sm:text-4xl">
                                v{version.version}
                              </span>
                              <span className="mt-1 block text-sm text-white/65">
                                {formatDate(version.releasedAt)}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors group-hover:text-white">
                              Unduh
                              <DownloadIcon className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                            </span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm text-white/75">
                      Belum ada versi sebelumnya.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p role="status" className="text-center text-sm text-white/75">
              Informasi versi belum tersedia.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function VersionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse gap-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-24"
    >
      <div className="flex flex-col items-center">
        <div className="h-3 w-32 rounded-full bg-white/15" />
        <div className="mt-6 h-24 w-72 rounded-2xl bg-white/15 sm:h-32 lg:h-36" />
        <div className="mt-6 h-3 w-40 rounded-full bg-white/15" />
        <div className="mt-8 h-12 w-48 rounded-full bg-white/15" />
      </div>
      <div className="space-y-6 pl-9">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-7 w-28 rounded-full bg-white/15" />
            <div className="h-3 w-20 rounded-full bg-white/15" />
          </div>
        ))}
      </div>
    </div>
  );
}