/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import carImage from '../../assets/img/Mobil 2 belakang.png';
import engineImage from '../../assets/img/engine.webp';
import cyl1Mask from '../../assets/img/engine-cyl1.webp';
import { h } from './jsx.tsx';

const CAR_IMAGE = carImage;

const STEPS = [
  { name: 'Sambungkan', title: 'Colok adapter, mobil mulai bicara', text: 'Adapter OBD-II dipasang di bawah dashboard. Aplikasi membaca data yang tersedia dari mobil Anda.' },
  { name: 'Kode', title: 'Silinder 1 gagal membakar', text: 'Penyebab yang umum: busi, koil, atau injektor. Jangan digas keras dan segera periksakan. Kalau lampu mesin berkedip, menepi.' },
  { name: 'Data', title: 'Angka yang bisa Anda pantau', text: 'Contoh pembacaan saat mesin langsam.' },
  { name: 'Riwayat', title: 'Sudah diperbaiki, dan tercatat', text: 'Catatan perbaikan tersimpan, jadi Anda tahu apa yang pernah terjadi pada mobil ini.' },
] as const;

/** Contoh data. Ganti dengan parameter yang benar-benar dibaca aplikasi. */
const ROWS: ReadonlyArray<ReadonlyArray<readonly [string, string]>> = [
  [['Sambungan', 'Aktif'], ['Port', 'OBD-II']],
  [['Kode', 'P0301'], ['Arti', 'Misfire silinder 1']],
  [['Putaran mesin', '780 rpm'], ['Suhu coolant', '89 °C'], ['Tegangan aki', '14,1 V'], ['Beban mesin', '21 %']],
  [['Kode', 'P0301'], ['Status', 'Diperbaiki bengkel']],
];

/**
 * Mesin 4 silinder DOHC generik (render 3D, ilustrasi). Silinder 1 ada di sisi puli.
 * Sorotan memakai topeng yang dirender dari model yang sama, jadi bentuknya pas.
 * Koordinat callout mengikuti ukuran gambar 1376 x 1155.
 */
function createEngineVisual(): { root: HTMLElement; cyl1: HTMLElement; tint: HTMLElement; callout: HTMLElement } {
  const tint = (<span className="absolute inset-0 bg-red-600 transition-colors duration-500" />) as HTMLElement;
  for (const prefix of ['mask', '-webkit-mask']) {
    tint.style.setProperty(`${prefix}-image`, `url("${cyl1Mask}")`);
    tint.style.setProperty(`${prefix}-size`, '100% 100%');
  }
  // Glow dipasang di pembungkus, karena filter pada elemen bertopeng akan ikut terpotong
  const cyl1 = (
    <div className="absolute inset-0 opacity-0 transition-opacity duration-500 [filter:drop-shadow(0_0_10px_rgba(220,38,38,0.8))]">
      {tint}
    </div>
  ) as HTMLElement;

  const callout = (<div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500" />) as HTMLElement;
  callout.innerHTML = `
    <svg viewBox="0 0 1376 1155" class="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M497 165L410 45H250" stroke-width="1.25" vector-effect="non-scaling-stroke"/>
      <circle cx="497" cy="165" r="9" fill="currentColor"/>
    </svg>
    <span class="absolute right-[82.5%] top-[3.9%] -translate-y-1/2 whitespace-nowrap text-xs font-medium md:text-sm">Silinder 1</span>`;

  const root = (
    <div className="relative aspect-[1376/1155] w-full">
      <img src={engineImage} alt="Ilustrasi mesin 4 silinder" draggable="false" className="h-full w-full object-contain" />
      {cyl1}
      {callout}
    </div>
  ) as HTMLElement;

  return { root, cyl1, tint, callout };
}

const clamp = (n: number): number => Math.min(Math.max(n, 0), 1);
const ease = (p: number, a: number, b: number): number => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Cerita diagnosis yang digerakkan scroll, bergaya lembar servis. */
export function createDiagnosisStory(): HTMLElement {
  const photo = (extra: string): HTMLElement =>
    (<img src={CAR_IMAGE} alt="" className={`absolute inset-0 h-full w-full object-contain ${extra}`} />) as HTMLElement;

  // Filter mewarnai siluet PNG transparan tanpa memberi warna pada kotak kanvasnya.
  const scanned = (
    <div className="absolute inset-0" style="clip-path:inset(0 100% 0 0)">
      {photo('[filter:grayscale(1)_sepia(0.85)_saturate(4)_hue-rotate(180deg)_brightness(0.9)_contrast(1.15)]')}
    </div>
  ) as HTMLElement;
  const beam = (
    <span className="pointer-events-none absolute inset-y-[20%] left-0 w-px bg-white opacity-0 shadow-[0_0_18px_4px_rgba(37,99,201,0.35)]" />
  ) as HTMLElement;
  const car = (
    <div className="relative aspect-[3/2] w-full overflow-hidden" role="img" aria-label="Foto mobil">
      {photo('')}
      {scanned}
      {beam}
    </div>
  ) as HTMLElement;

  const { root: engineVisual, cyl1, tint, callout } = createEngineVisual();
  const engine = (
    <div className="absolute left-1/2 top-1/2 w-[min(100%,52svh)] -translate-x-1/2 -translate-y-1/2 text-ink opacity-0 md:w-[min(100%,70svh)]">
      {engineVisual}
    </div>
  ) as HTMLElement;

  const panels = STEPS.map(
    (step, i) =>
      (
        <div className="transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none">
          <h3 className="text-[clamp(1.6rem,3.4vw,3rem)] font-medium leading-[1.05] tracking-[-0.03em]">{step.title}</h3>
          <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-ink-soft md:text-base">{step.text}</p>
          <dl className="mt-5 border-t border-ink">
            {ROWS[i].map(([key, value]) => (
              <div className="flex items-baseline justify-between gap-4 border-b border-hairline py-2">
                <dt className="text-sm text-ink-soft">{key}</dt>
                <dd className={`text-right text-lg font-medium tabular-nums md:text-xl ${i === 1 ? 'text-red-600' : ''}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) as HTMLElement,
  );

  const bars: HTMLElement[] = [];
  const progress = (
    <ol className="grid grid-cols-4 gap-3">
      {STEPS.map((step) => {
        const bar = (<span className="block h-full w-full origin-left bg-brand" style="transform:scaleX(0)" />) as HTMLElement;
        bars.push(bar);
        return (
          <li className="text-xs text-ink-soft">
            <span className="mb-2 block h-0.5 bg-hairline">{bar}</span>
            {step.name}
          </li>
        );
      })}
    </ol>
  ) as HTMLElement;

  const stage = (
    <div className="sticky top-0 flex h-svh flex-col overflow-hidden bg-background px-6 pb-5 pt-16 text-ink sm:px-10">
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-4 md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:grid-rows-1 md:gap-12">
        <div className="grid self-end md:order-first md:self-center order-last">{panels}</div>
        <div className="relative flex min-h-0 items-center justify-center">
          <div className="w-[min(100%,80svh)]">{car}</div>
          {engine}
        </div>
      </div>
      <div className="mt-5">{progress}</div>
    </div>
  ) as HTMLElement;

  const story = (<div className="relative h-[500svh]">{stage}</div>) as HTMLElement;

  // Batas tiap tahap pada progres scroll (0-1)
  const EDGES = [0, 0.38, 0.6, 0.8, 1];

  const render = (): void => {
    const box = story.getBoundingClientRect();
    const p = clamp(-box.top / Math.max(box.height - stage.offsetHeight, 1));
    const step = p < EDGES[1] ? 0 : p < EDGES[2] ? 1 : p < EDGES[3] ? 2 : 3;

    const scan = ease(p, 0.04, 0.24);
    scanned.style.clipPath = `inset(0 ${100 - scan * 100}% 0 0)`;
    beam.style.left = `${scan * 100}%`;
    beam.style.opacity = scan > 0 && scan < 1 ? '1' : '0';

    // Mobil mengecil ke pojok sebagai peta lokasi, gambar mesin mengambil tempatnya
    const move = ease(p, 0.3, 0.42);
    car.style.transformOrigin = 'top right';
    car.style.transform = `translate(${move * 14}%, ${-move * 28}%) scale(${1 - 0.7 * move})`;
    engine.style.opacity = String(ease(p, 0.34, 0.44));
    // Di layar sempit tidak ada ruang untuk peta lokasi
    car.style.opacity = window.innerWidth < 768 ? String(1 - move) : '1';

    const fault = step === 1;
    // Tahap 2: gangguan (merah). Tahap 4: sudah diperbaiki (warna brand). Selain itu normal.
    const repaired = step === 3;
    cyl1.style.opacity = fault ? '0.78' : repaired ? '0.65' : '0';
    cyl1.style.filter = repaired ? 'none' : '';
    cyl1.classList.toggle('animate-pulse', fault);
    cyl1.classList.toggle('motion-reduce:animate-none', fault);
    tint.classList.toggle('!bg-brand', repaired);
    callout.style.opacity = fault || repaired ? '1' : '0';

    panels.forEach((panel, i) => {
      panel.style.opacity = i === step ? '1' : '0';
      panel.style.visibility = i === step ? 'visible' : 'hidden';
    });
    bars.forEach((bar, i) => {
      bar.style.transform = `scaleX(${clamp((p - EDGES[i]) / (EDGES[i + 1] - EDGES[i]))})`;
    });
  };

  let queued = false;
  const ask = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // Render pertama setelah elemen terpasang dan punya ukuran
  new ResizeObserver(ask).observe(stage);

  return story;
}