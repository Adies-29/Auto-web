/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import carImage from '../../assets/img/Mobil 2 belakang.png';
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

/** Gambar garis flat-six (ilustrasi) dengan garis penunjuk ke silinder 1. */
function engineSvg(): string {
  let parts = '';
  for (let row = 0; row < 3; row++) {
    const y = 82 + row * 94;
    for (const x of [116, 380]) {
      const headX = x === 116 ? x - 34 : x + 104;
      let fins = '';
      for (let i = 1; i <= 6; i++) fins += `<path d="M${x + i * 14} ${y - 6}v82"/>`;
      parts += `<g ${row === 0 && x === 116 ? 'data-cyl1' : ''}>
        <rect x="${x}" y="${y}" width="104" height="70"/>${fins}
        <rect x="${headX}" y="${y + 6}" width="34" height="58"/></g>`;
    }
    parts += `<circle cx="300" cy="${y + 35}" r="24"/><path d="M220 ${y + 35}h56M324 ${y + 35}h56"/>
      <path d="M300 ${y + 3}v64M268 ${y + 35}h64" stroke-dasharray="6 5" stroke-width="0.8"/>`;
  }
  return `<svg viewBox="60 0 480 410" class="h-auto w-full" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    ${parts}<rect x="232" y="62" width="136" height="300" rx="20"/>
    <path d="M250 62C250 24 350 24 350 62M270 362v34h60v-34"/>
    <g data-callout><path d="M150 82V30H70"/><circle cx="150" cy="82" r="4" fill="currentColor"/>
    <text x="70" y="20" fill="currentColor" stroke="none" font-size="17">Silinder 1</text></g></svg>`;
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

  const engine = (<div className="absolute left-1/2 top-1/2 w-[min(100%,56svh)] -translate-x-1/2 -translate-y-1/2 text-ink opacity-0" />) as HTMLElement;
  engine.innerHTML = engineSvg();
  const cyl1 = engine.querySelector('[data-cyl1]') as SVGGElement;
  const callout = engine.querySelector('[data-callout]') as SVGGElement;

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
    car.style.transform = `translateY(${-move * 12}%) scale(${1 - 0.68 * move})`;
    engine.style.opacity = String(ease(p, 0.34, 0.44));
    // Di layar sempit tidak ada ruang untuk peta lokasi
    car.style.opacity = window.innerWidth < 768 ? String(1 - move) : '1';

    const fault = step === 1;
    cyl1.classList.toggle('text-red-600', fault);
    cyl1.setAttribute('stroke-width', fault || step === 3 ? '3' : '1.5');
    cyl1.classList.toggle('text-brand', step === 3);
    callout.style.opacity = step === 1 || step === 3 ? '1' : '0';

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