export type ModelVersionStatus = 'ACTIVE' | 'ARCHIVED';

export type ModelVersion = {
  id: string;
  version: string;
  accuracy: number | null;
  notes: string | null;
  fileName: string;
  fileSize: number;
  status: ModelVersionStatus;
  trainedAt: string | null;
  createdAt: string;
};

export type AiModel = {
  id: string;
  name: string;
  description: string;
  activeVersionId: string | null;
  versions: ModelVersion[];
};

export type NewModelVersion = {
  version: string;
  accuracy?: number | null;
  notes?: string;
  file: File;
};

// shortcut: data contoh di memori sampai endpoint model AI tersedia.
// Ganti isi fungsi di bawah dengan api.get/api.post/api.delete seperti service lain:
// GET    /admin/models
// POST   /admin/models/:modelId/versions        (multipart: file, version, accuracy?, notes?)
// POST   /admin/models/:modelId/versions/:versionId/activate
// DELETE /admin/models/:modelId/versions/:versionId
const mockModels: AiModel[] = [
  {
    id: 'sentiment',
    name: 'Sentimen analisis',
    description: 'Dipakai untuk ulasan Play Store',
    activeVersionId: 'sentiment-v2',
    versions: [
      {
        id: 'sentiment-v2',
        version: 'v2',
        accuracy: 91.2,
        notes: 'Dataset ulasan Q4 2026',
        fileName: 'sentimen-v2.zip',
        fileSize: 44_040_192,
        status: 'ACTIVE',
        trainedAt: '2026-12-07',
        createdAt: '2026-12-08T10:00:00.000Z',
      },
      {
        id: 'sentiment-v1',
        version: 'v1',
        accuracy: 87.4,
        notes: null,
        fileName: 'sentimen-v1.zip',
        fileSize: 39_845_888,
        status: 'ARCHIVED',
        trainedAt: '2026-11-12',
        createdAt: '2026-11-12T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'topic',
    name: 'Ekstraksi topik',
    description: 'Dipakai untuk topik keluhan ulasan',
    activeVersionId: 'topic-v1',
    versions: [
      {
        id: 'topic-v1',
        version: 'v1',
        accuracy: 84,
        notes: null,
        fileName: 'topik-v1.zip',
        fileSize: 31_457_280,
        status: 'ACTIVE',
        trainedAt: '2026-11-12',
        createdAt: '2026-11-12T09:30:00.000Z',
      },
    ],
  },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const findModel = (modelId: string) => {
  const model = mockModels.find((item) => item.id === modelId);
  if (!model) throw new Error(`Model ${modelId} tidak ditemukan.`);
  return model;
};

export const getModels = async () => {
  await delay(250);
  return structuredClone(mockModels);
};

export const addModelVersion = async (
  modelId: string,
  input: NewModelVersion,
) => {
  await delay(400);
  const model = findModel(modelId);

  model.versions.unshift({
    id: `${modelId}-${crypto.randomUUID()}`,
    version: input.version,
    accuracy: input.accuracy ?? null,
    notes: input.notes?.trim() || null,
    fileName: input.file.name,
    fileSize: input.file.size,
    status: 'ARCHIVED',
    trainedAt: null,
    createdAt: new Date().toISOString(),
  });

  return structuredClone(model);
};

export const activateModelVersion = async (
  modelId: string,
  versionId: string,
) => {
  await delay(300);
  const model = findModel(modelId);
  if (!model.versions.some((item) => item.id === versionId)) {
    throw new Error(`Versi ${versionId} tidak ditemukan.`);
  }

  model.versions = model.versions.map((item) => ({
    ...item,
    status: item.id === versionId ? 'ACTIVE' : 'ARCHIVED',
  }));
  model.activeVersionId = versionId;

  return structuredClone(model);
};

export const deleteModelVersion = async (
  modelId: string,
  versionId: string,
) => {
  await delay(300);
  const model = findModel(modelId);
  const version = model.versions.find((item) => item.id === versionId);
  if (!version) throw new Error(`Versi ${versionId} tidak ditemukan.`);
  if (version.status === 'ACTIVE') {
    throw new Error('Versi aktif tidak bisa dihapus.');
  }

  model.versions = model.versions.filter((item) => item.id !== versionId);

  return structuredClone(model);
};
