import type {
  DiagnosticCodeReference,
  VehicleDemoStatus,
} from '../types/index.ts';

/**
 * Provides clearly labeled demo/preview vehicle data and disclaimers.
 *
 * IMPORTANT: No real OBD-II adapter, Bluetooth transport, or backend API is
 * connected on this landing page. Never present data returned here as live
 * readings or confirmed mechanical diagnoses.
 */
export class VehicleDataService {
  readonly #demoStatus: VehicleDemoStatus;
  readonly #referenceNotes: readonly DiagnosticCodeReference[];

  constructor() {
    this.#demoStatus = {
      badge: 'OBD-II',
      caption: 'OBD Ai detection app',
      connectionState: 'demo-preview',
      isDemoData: true,
      disclaimer:
        'Illustrative app preview only — no active OBD-II adapter or Bluetooth connection exists on this website.',
      systemMarkers: ['#5790e6', '#c2e029', '#0b6e97', '#ffffff'],
      image: '/assets/1.webp',
      alt: 'Modern car shown in a premium automotive setting',
    };
    this.#referenceNotes = [
      {
        code: 'Demo',
        summary:
          'Illustrative placeholder — connect a supported OBD-II adapter in the mobile app to read vehicle-reported codes.',
        isDemoSample: true,
        note: 'OBD-II trouble codes indicate what a vehicle module reports; they do not by themselves confirm every mechanical fault.',
      },
    ];
  }

  public getDemoStatus(): VehicleDemoStatus {
    return this.#demoStatus;
  }

  public getDiagnosticDisclaimers(): readonly DiagnosticCodeReference[] {
    return this.#referenceNotes;
  }

  public isAdapterConnected(): boolean {
    return false;
  }
}
