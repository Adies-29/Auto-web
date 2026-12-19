/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, type ComponentType } from "react";

import { hideBrokenImage } from "@/lib/image";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Data                                                                       */
/* -------------------------------------------------------------------------- */

interface ScreenProps {
  /** true saat fitur ini sedang dipilih (dipakai untuk memicu animasi) */
  active: boolean;
}

interface Feature {
  number: string;
  title: string;
  description: string;
  /** Grafis bawaan yang digambar dengan kode. */
  Screen: ComponentType<ScreenProps>;
  /**
   * Opsional: path gambar di folder public, contoh "/images/feature-1.png".
   * Jika diisi, gambar ini menggantikan grafis bawaan di dalam layar ponsel
   * (disarankan rasio mendekati 9:19, mis. screenshot aplikasi).
   */
  image?: string;
}

const FEATURES: Feature[] = [
  {
    number: "01",
    title: "Data kendaraan real-time",
    description:
      "Pantau data sensor kendaraan seperti RPM dan suhu mesin secara langsung dari ponsel.",
    Screen: LiveDataScreen,
    // image: "/images/feature-1.png",
  },
  {
    number: "02",
    title: "Diagnosis DTC cerdas",
    description:
      "Pahami kode kerusakan OBD-II dengan penjelasan yang lebih mudah dimengerti.",
    Screen: DtcScreen,
    // image: "/images/feature-2.png",
  },
  {
    number: "03",
    title: "Koneksi OBD-II",
    description:
      "Hubungkan aplikasi dengan perangkat OBD-II yang kompatibel untuk mulai memeriksa kendaraan.",
    Screen: ConnectScreen,
    // image: "/images/feature-3.png",
  },
];

/* -------------------------------------------------------------------------- */
/*  Main component                                                             */
/* -------------------------------------------------------------------------- */

export function Features() {
  const [index, setIndex] = useState(0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
          Pahami mobilmu lebih jauh
        </h2>
      </div>

      <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-16">
        {/* Daftar fitur */}
        <ol className="order-2 border-b border-neutral-900/10 lg:order-1">
          {FEATURES.map((feature, i) => {
            const isActive = i === index;
            return (
              <li key={feature.number} className="border-t border-neutral-900/10">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-expanded={isActive}
                  aria-controls={`feature-panel-${i}`}
                  className="group flex w-full items-start gap-5 py-6 text-left sm:gap-8 sm:py-8"
                >
                  <span
                    className={cn(
                      "pt-2 text-xs font-medium tracking-[0.16em] transition-colors",
                      isActive ? "text-neutral-950" : "text-neutral-400",
                    )}
                  >
                    {feature.number}
                  </span>
                  <span className="flex-1">
                    <span
                      className={cn(
                        "block font-serif text-2xl leading-tight tracking-tight transition-colors sm:text-4xl",
                        isActive
                          ? "text-neutral-950"
                          : "text-neutral-400 group-hover:text-neutral-600",
                      )}
                    >
                      {feature.title}
                    </span>
                    <span
                      id={`feature-panel-${i}`}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500",
                        isActive
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block max-w-md pt-3 text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                          {feature.description}
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Panel ponsel (terpotong di bawah, senada dengan hero) */}
        <div className="relative order-1 h-[30rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] sm:h-[34rem] lg:order-2">
          <div className="relative mx-auto mt-10 aspect-[9/19] w-[17rem] rounded-[2.75rem] border-[7px] border-neutral-600 bg-gradient-to-b from-white to-neutral-100 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)] sm:w-[19rem]">
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-3 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-neutral-950"
            />
            <div className="absolute inset-0 overflow-hidden rounded-[2.1rem]">
              {FEATURES.map((feature, i) => {
                const isActive = i === index;
                return (
                  <div
                    key={feature.number}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-500",
                      !feature.image && "px-4 pt-14",
                      isActive ? "opacity-100" : "pointer-events-none opacity-0",
                    )}
                  >
                    {feature.image ? (
                      <img
                        src={feature.image}
                        alt={feature.title}
                        onError={hideBrokenImage}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <feature.Screen active={isActive} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Grafis di dalam layar ponsel                                               */
/* -------------------------------------------------------------------------- */

function ScreenLabel({ children }: { children: string }) {
  return (
    <p className="text-[10px] font-semibold tracking-[0.18em] text-neutral-400">
      {children}
    </p>
  );
}

const GAUGE_MAX_RPM = 8;
const GAUGE_RPM = 3.2;
const GAUGE_ARC = "M20 100A80 80 0 0 1 180 100";

const GAUGE_TICKS = Array.from({ length: GAUGE_MAX_RPM + 1 }, (_, i) => {
  const a = Math.PI - (i * Math.PI) / GAUGE_MAX_RPM;
  return {
    x1: 100 + 62 * Math.cos(a),
    y1: 100 - 62 * Math.sin(a),
    x2: 100 + 68 * Math.cos(a),
    y2: 100 - 68 * Math.sin(a),
  };
});

const LIVE_STATS = [
  { label: "Suhu mesin", value: "92°C", pct: 62 },
  { label: "Kecepatan", value: "64 km/h", pct: 40 },
  { label: "Throttle", value: "18%", pct: 18 },
];

function LiveDataScreen({ active }: ScreenProps) {
  const rpm = active ? GAUGE_RPM : 0;
  const pct = (rpm / GAUGE_MAX_RPM) * 100;
  const deg = -90 + (rpm / GAUGE_MAX_RPM) * 180;

  return (
    <div>
      <ScreenLabel>LIVE DATA</ScreenLabel>

      <svg viewBox="0 0 200 112" className="mt-3 w-full" aria-hidden="true">
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-neutral-200"
        />
        <path
          d={GAUGE_ARC}
          pathLength={100}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${pct} 100`}
          className="text-neutral-950 transition-[stroke-dasharray] duration-1000 ease-out"
        />
        {GAUGE_TICKS.map((t, i) => (
          <line
            key={i}
            {...t}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="text-neutral-300"
          />
        ))}
        <g
          style={{
            transformOrigin: "100px 100px",
            transform: `rotate(${deg}deg)`,
            transition: "transform 1s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        >
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="36"
            stroke="#0a0a0a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <circle cx="100" cy="100" r="6" fill="#0a0a0a" />
      </svg>

      <p className="text-center">
        <span className="font-serif text-3xl">3.240</span>
        <span className="ml-1.5 text-[10px] font-semibold tracking-[0.18em] text-neutral-500">
          RPM
        </span>
      </p>

      <ul className="mt-5 space-y-3">
        {LIVE_STATS.map((s) => (
          <li key={s.label}>
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500">{s.label}</span>
              <span className="font-medium text-neutral-950">{s.value}</span>
            </div>
            <div className="mt-1.5 h-1 rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-neutral-950 transition-[width] duration-1000 ease-out"
                style={{ width: active ? `${s.pct}%` : "0%" }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DTC_CAUSES = ["Busi sudah aus", "Koil pengapian lemah", "Injektor tersumbat"];

function DtcScreen(_props: ScreenProps) {
  return (
    <div>
      <ScreenLabel>DIAGNOSIS</ScreenLabel>

      <div className="mt-3 rounded-2xl border border-neutral-900/10 bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="font-serif text-3xl">P0301</span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-neutral-600">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-950" />
            Perlu perhatian
          </span>
        </div>
        <p className="mt-1 text-xs text-neutral-600">
          Misfire terdeteksi di silinder 1
        </p>
      </div>

      <div className="mt-5">
        <ScreenLabel>KEMUNGKINAN PENYEBAB</ScreenLabel>
      </div>
      <ul className="mt-3 space-y-3">
        {DTC_CAUSES.map((cause, i) => (
          <li key={cause} className="flex items-center gap-3 text-xs">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-neutral-900/15 text-[10px] text-neutral-500">
              {i + 1}
            </span>
            {cause}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex h-9 items-center justify-center rounded-full bg-neutral-950 text-xs font-medium text-white">
        Lihat solusi
      </div>
    </div>
  );
}

function ConnectScreen({ active }: ScreenProps) {
  return (
    <div>
      <ScreenLabel>KONEKSI OBD-II</ScreenLabel>

      <div className="relative mx-auto mt-6 grid h-32 w-32 place-items-center">
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full border border-neutral-900/20 motion-reduce:animate-none"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-neutral-900/10"
        />
        <span
          aria-hidden="true"
          className="absolute inset-4 rounded-full border border-neutral-900/10"
        />
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-neutral-950 text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            className="size-6"
          >
            <path d="M12 2v20l7-6-12-8m0 8 12-8-7-6" />
          </svg>
        </span>
      </div>

      <p className="mt-4 text-center text-xs text-neutral-600">
        Siap memeriksa kendaraan
      </p>

      <ul className="mt-5 space-y-2">
        <li className="flex items-center justify-between rounded-2xl border border-neutral-900/10 bg-white px-3 py-2.5 text-xs">
          <span className="font-medium">OBDII-ELM327</span>
          <span className="inline-flex items-center gap-1 text-neutral-600">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="size-3"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            Terhubung
          </span>
        </li>
        <li className="flex items-center justify-between rounded-2xl border border-neutral-900/10 px-3 py-2.5 text-xs opacity-50">
          <span className="font-medium">OBD-Link MX</span>
          <span className="text-neutral-600">Tersedia</span>
        </li>
      </ul>
    </div>
  );
}