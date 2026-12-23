/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { CapabilityMarkerItem } from '../types/index.ts';
import { appendStackedClipLines } from '../ui/dom.tsx';
import { createEyebrow } from '../ui/sharedComponents.tsx';
import { h } from '../ui/jsx.tsx';

export interface CapabilitiesBandRefs {
  section: HTMLElement;
  titleLines: HTMLElement[];
  cells: HTMLElement[];
}

const BAND_EYEBROW = 'Vehicle data, at a glance';
const BAND_TITLE_LINES: readonly [string, string] = [
  'Know what',
  'your car tells you',
];

const CAPABILITY_MARKERS: readonly CapabilityMarkerItem[] = [
  {
    id: 'cap-obd',
    label: 'OBD-II adapter integration',
    value: 'OBD-II',
    description: 'Vehicle diagnostics through an OBD-II adapter',
  },
  {
    id: 'cap-dtc',
    label: 'Diagnostic trouble codes',
    value: 'DTC',
    description: 'Diagnostic trouble-code information',
  },
  {
    id: 'cap-live',
    label: 'Available vehicle telemetry',
    value: 'LIVE',
    description: 'Available vehicle data and monitoring',
  },
  {
    id: 'cap-log',
    label: 'Maintenance log timeline',
    value: 'LOG',
    description: 'Maintenance and service history',
  },
];

interface CapabilityMedia {
  /** Gambar (wajib, juga dipakai sebagai poster video). */
  image: string;
  /** Video opsional (mp4/webm), diputar muted + loop saat hover. */
  video?: string;
}

/** Kunci = id pada CAPABILITY_MARKERS. Ganti path dengan aset milikmu. */
const CAPABILITY_MEDIA: Record<string, CapabilityMedia> = {
  'cap-obd': { image: 'https://hips.hearstapps.com/hmg-prod/images/79f47efb-285f-429b-983c-e5013fd51c0b.jpg?crop=1.00xw:1.00xh;0,0&resize=640:*' , video: '' },
  'cap-dtc': { image: 'https://cdn.prod.website-files.com/68017d3e3672af6fe0656d19/68f2b91313cede2912e8d4d0_DTC.webp' , video: '' },
  'cap-live': { image: 'https://res.cloudinary.com/ppd2cqj8/image/upload/v1797756895/Live_Data_Vehicle_Dashboard.png', video: '' },
  'cap-log': { image: '/assets/band/log.webp', video: 'https://res.cloudinary.com/ppd2cqj8/video/upload/v1796715527/samples/sea-turtle.mp4' },
};

/**
 * Deep-navy Data & Capabilities band (#vehicle-history).
 * Hover/fokus pada sebuah kolom mengganti background dengan gambar/video fitur.
 */
export class CapabilitiesBandSection {
  public render(): CapabilitiesBandRefs {
    const title = (
      <h2
        id="data-title"
        className="mt-4 text-[min(2.25rem,8.5vw)] sm:text-[min(3rem,6vw)] lg:text-5xl font-medium leading-[0.95] tracking-[-0.02em]"
      />
    ) as HTMLElement;
    const { inners: titleLines } = appendStackedClipLines(
      title,
      BAND_TITLE_LINES,
    );

    const layers: HTMLElement[] = [];
    const videos: Array<HTMLVideoElement | null> = [];

    // Lapisan background per fitur
    CAPABILITY_MARKERS.forEach((marker) => {
      const media = CAPABILITY_MEDIA[marker.id];
      let videoEl: HTMLVideoElement | null = null;

      const layer = (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none"
        >
          {media?.image ? (
            <img
              src={media.image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable="false"
              className="h-full w-full object-cover"
            />
          ) : null}
          {media?.video ? (
            <video
              src={media.video}
              poster={media.image}
              muted
              loop
              playsinline
              preload="none"
              className="absolute inset-0 h-full w-full object-cover"
              ref={(el) => {
                videoEl = el as HTMLVideoElement;
              }}
            />
          ) : null}
        </div>
      ) as HTMLElement;

      layers.push(layer);
      videos.push(videoEl);
    });

    const setActive = (active: number | null): void => {
      layers.forEach((layer, i) => {
        const on = i === active;
        layer.style.opacity = on ? '1' : '0';
        const v = videos[i];
        if (v) {
          if (on) void v.play().catch(() => undefined);
          else v.pause();
        }
      });
      // Overlay baru terlihat saat ada media aktif
      overlay.style.opacity = active === null ? '0' : '1';
    };

    // Overlay gelap supaya teks putih tetap terbaca di atas foto
    const overlay = (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-brand-deep/70 via-brand-deep/55 to-brand-deep/85 opacity-0 transition-opacity duration-500 motion-reduce:transition-none"
      />
    ) as HTMLElement;

    const cells = CAPABILITY_MARKERS.map((marker, i) => {
      const cell = (
        <div
          tabindex="0"
          className="cursor-pointer border-t border-white/20 pt-5 outline-none transition-colors duration-300 will-change-transform hover:border-white focus-visible:border-white"
        >
          <dt className="sr-only">{marker.label}</dt>
          <dd className="text-[min(3rem,12.5vw)] font-medium leading-none tracking-[-0.02em] sm:text-6xl lg:text-7xl">
            {marker.value}
          </dd>
          <dd className="mt-3 text-sm leading-relaxed text-white/65">
            {marker.description}
          </dd>
        </div>
      ) as HTMLElement;

      cell.addEventListener('pointerenter', () => setActive(i));
      cell.addEventListener('pointerleave', () => setActive(null));
      cell.addEventListener('focus', () => setActive(i));
      cell.addEventListener('blur', () => setActive(null));
      return cell;
    });

    const section = (
      <section
        id="vehicle-history"
        aria-labelledby="data-title"
        className="relative isolate mt-3 overflow-hidden rounded-card-lg bg-brand-deep px-6 py-20 text-white sm:px-10"
      >
        {layers}
        {overlay}
        {createEyebrow(BAND_EYEBROW, 'light')}
        {title}
        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {cells}
        </dl>
      </section>
    ) as HTMLElement;

    return { section, titleLines, cells };
  }
}