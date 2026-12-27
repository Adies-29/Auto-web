/** @jsxRuntime classic */
/** @jsx h */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { h } from '../ui/jsx.tsx';
import { createDiagnosisStory } from '../ui/diagnosisStory.tsx';

export interface CapabilitiesBandRefs {
  section: HTMLElement;
  titleLines: HTMLElement[];
  cells: HTMLElement[];
}

/** Penanda "geser ke bawah", khusus mobile. */
function createScrollHint(): HTMLElement[] {
  const hint = (
    <div
      aria-hidden="true"
      className="pointer-events-none sticky bottom-0 z-20 h-0 transition-opacity duration-300 md:hidden"
    >
      <div className="absolute inset-x-0 bottom-16 flex justify-center">
        <div className="flex animate-pulse items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-white motion-reduce:animate-none">
          <span className="text-[10px] font-medium">Geser ke bawah</span>
          <span className="mb-1 block h-1.5 w-1.5 rotate-45 border-b-2 border-r-2 border-white" />
        </div>
      </div>
    </div>
  ) as HTMLElement;

  // titik di ujung section: kalau sudah terlihat, penanda disembunyikan
  const end = (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px" />
  ) as HTMLElement;

  new IntersectionObserver(([entry]) => {
    hint.classList.toggle('opacity-0', entry.isIntersecting);
  }).observe(end);

  return [hint, end];
}

/** Section (#vehicle-history): cerita diagnosis berbasis scroll. */
export class CapabilitiesBandSection {
  public render(): CapabilitiesBandRefs {
    const [scrollHint, scrollEnd] = createScrollHint();

    // overflow-clip, bukan overflow-hidden: hidden membuat sticky tidak bekerja
    const section = (
      <section
        id="vehicle-history"
        aria-label="Diagnosis kendaraan"
        className="relative isolate mt-3 overflow-clip rounded-card-lg bg-brand-deep text-white"
      >
        {createDiagnosisStory()}
        {scrollHint}
        {scrollEnd}
      </section>
    ) as HTMLElement;

    // Array kosong dipertahankan supaya kode pemanggil tetap cocok
    return { section, titleLines: [], cells: [] };
  }
}