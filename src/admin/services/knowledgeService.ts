import { api } from './api';

export type KnowledgeSourceType =
  | 'APP_ABOUT'
  | 'VEHICLE_SPEC'
  | 'DTC_DICTIONARY';

export type KnowledgeStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'READY'
  | 'FAILED'
  | 'ARCHIVED';

export type KnowledgeIngestionLog = {
  id: string;
  documentId: string;
  status: string;
  chunkCount: number;
  errorMsg: string | null;
  runAt: string;
};

export type KnowledgeDocument = {
  id: string;
  sourceType: KnowledgeSourceType;
  sourceId: string | null;
  title: string;
  fileName: string | null;
  filePath: string | null;
  fileSize: string | number | null;
  fileHash: string | null;
  status: KnowledgeStatus;
  errorMsg: string | null;
  metadata: Record<string, unknown>;
  uploadedById: string | null;
  createdAt: string;
  updatedAt: string;
  chunkCount?: number;
  ingestionLogs?: KnowledgeIngestionLog[];
};

export type UploadKnowledgeInput = {
  file: File;
  sourceType: KnowledgeSourceType;
  sourceId?: string;
  title?: string;
  metadata?: string;
};

export type GetKnowledgeDocumentsParams = {
  status?: KnowledgeStatus;
  sourceType?: KnowledgeSourceType;
  limit?: number;
};

export const getKnowledgeDocuments = (params?: GetKnowledgeDocumentsParams) =>
  api
    .get<KnowledgeDocument[]>('/admin/knowledge/documents', { params })
    .then((res) => res.data);

export const getKnowledgeDocument = (id: string) =>
  api
    .get<KnowledgeDocument>(
      `/admin/knowledge/documents/${encodeURIComponent(id)}`,
    )
    .then((res) => res.data);

export const uploadKnowledgeDocument = (input: UploadKnowledgeInput) => {
  const form = new FormData();
  form.append('file', input.file);
  form.append('sourceType', input.sourceType);
  if (input.sourceId?.trim()) form.append('sourceId', input.sourceId.trim());
  if (input.title?.trim()) form.append('title', input.title.trim());
  if (input.metadata?.trim()) form.append('metadata', input.metadata.trim());

  return api
    .post<KnowledgeDocument>('/admin/knowledge/documents', form)
    .then((res) => res.data);
};

export const deleteKnowledgeDocument = (id: string) =>
  api
    .delete<{ deleted: boolean; id: string }>(
      `/admin/knowledge/documents/${encodeURIComponent(id)}`,
    )
    .then((res) => res.data);
