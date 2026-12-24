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

/** Section (#vehicle-history): cerita diagnosis berbasis scroll. */
export class CapabilitiesBandSection {
  public render(): CapabilitiesBandRefs {
    // overflow-clip, bukan overflow-hidden: hidden membuat sticky tidak bekerja
    const section = (
      <section
        id="vehicle-history"
        aria-label="Diagnosis kendaraan"
        className="relative isolate mt-3 overflow-clip rounded-card-lg bg-brand-deep text-white"
      >
        {createDiagnosisStory()}
      </section>
    ) as HTMLElement;

    // Array kosong dipertahankan supaya kode pemanggil tetap cocok
    return { section, titleLines: [], cells: [] };
  }
}