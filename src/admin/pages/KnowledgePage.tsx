import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Delete01Icon,
  FileUploadIcon,
  Search01Icon,
  ViewIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import PermissionGate from '../components/PermissionGate';
import {
  useDeleteKnowledgeDocument,
  useKnowledgeDocument,
  useKnowledgeDocuments,
  useUploadKnowledgeDocument,
} from '../hooks/useKnowledge';
import type {
  KnowledgeDocument,
  KnowledgeSourceType,
  KnowledgeStatus,
} from '../services/knowledgeService';

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.json', '.md', '.markdown', '.txt'];

const SOURCE_TYPES: Array<{
  value: KnowledgeSourceType;
  label: string;
  hint: string;
}> = [
  {
    value: 'APP_ABOUT',
    label: 'Tentang aplikasi',
    hint: 'Cara pakai, FAQ, troubleshooting koneksi OBD.',
  },
  {
    value: 'VEHICLE_SPEC',
    label: 'Spesifikasi kendaraan',
    hint: 'Kapasitas oli, busi, tekanan ban, interval servis.',
  },
  {
    value: 'DTC_DICTIONARY',
    label: 'Kamus DTC',
    hint: 'Arti kode DTC, penyebab umum, langkah diagnosis.',
  },
];

const STATUS_META: Record<
  KnowledgeStatus,
  { label: string; className: string }
> = {
  PENDING: { label: 'Menunggu', className: 'bg-amber-500/15 text-amber-700' },
  PROCESSING: { label: 'Diproses', className: 'bg-blue-500/15 text-blue-700' },
  READY: { label: 'Siap', className: 'bg-emerald-600/10 text-emerald-700' },
  FAILED: { label: 'Gagal', className: 'bg-destructive/10 text-destructive' },
  ARCHIVED: { label: 'Arsip', className: 'bg-muted text-muted-foreground' },
};

const STATUS_FILTERS: Array<{ value: 'ALL' | KnowledgeStatus; label: string }> =
  [
    { value: 'ALL', label: 'Semua' },
    { value: 'READY', label: 'Siap' },
    { value: 'PROCESSING', label: 'Diproses' },
    { value: 'PENDING', label: 'Menunggu' },
    { value: 'FAILED', label: 'Gagal' },
  ];

const sourceLabel = (value: KnowledgeSourceType) =>
  SOURCE_TYPES.find((item) => item.value === value)?.label ?? value;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(' ');
    if (message) return message;
  }
  return error instanceof Error && !axios.isAxiosError(error)
    ? error.message
    : fallback;
};

const formatFileSize = (value: string | number | null) => {
  if (value == null) return '—';
  const bytes = Number(value);
  if (!Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

type UploadDialogProps = {
  onClose: () => void;
};

function UploadDocumentDialog({ onClose }: UploadDialogProps) {
  const upload = useUploadKnowledgeDocument();
  const [file, setFile] = useState<File | null>(null);
  const [sourceType, setSourceType] =
    useState<KnowledgeSourceType>('APP_ABOUT');
  const [title, setTitle] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [metadata, setMetadata] = useState('');

  const activeSource = SOURCE_TYPES.find((item) => item.value === sourceType);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!file) {
      toast.error('File dokumen wajib dipilih.');
      return;
    }

    const fileName = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext))) {
      toast.error(`Format tidak didukung. Gunakan: ${ALLOWED_EXTENSIONS.join(', ')}`);
      return;
    }
    if (file.size === 0) {
      toast.error('File kosong.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error('Ukuran file melebihi 20 MB.');
      return;
    }

    if (metadata.trim()) {
      try {
        const parsed: unknown = JSON.parse(metadata);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          toast.error('Metadata harus berupa JSON object.');
          return;
        }
      } catch {
        toast.error('Metadata bukan JSON yang valid.');
        return;
      }
    }

    try {
      const document = await upload.mutateAsync({
        file,
        sourceType,
        title,
        sourceId,
        metadata,
      });
      toast.success(
        `Dokumen "${document.title}" diunggah dan masuk antrean ingestion.`,
      );
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Gagal mengunggah dokumen. Coba lagi.'));
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !upload.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Upload dokumen</DialogTitle>
            <DialogDescription>
              Dokumen diproses di antrean: ekstrak teks, pecah chunk, lalu
              di-embed agar bisa dipakai chatbot.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">File dokumen</span>
              <Input
                type="file"
                accept={ALLOWED_EXTENSIONS.join(',')}
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <span className="text-xs text-muted-foreground">
                {file
                  ? `${file.name} · ${formatFileSize(file.size)}`
                  : 'PDF, JSON, MD, atau TXT · maksimal 20 MB.'}
              </span>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Jenis sumber</span>
              <div className="flex flex-wrap gap-1">
                {SOURCE_TYPES.map((item) => (
                  <Button
                    key={item.value}
                    type="button"
                    size="sm"
                    variant={sourceType === item.value ? 'default' : 'outline'}
                    onClick={() => setSourceType(item.value)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                {activeSource?.hint}
              </span>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Judul — opsional</span>
              <Input
                maxLength={200}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Default: nama file"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">ID sumber — opsional</span>
              <Input
                maxLength={100}
                value={sourceId}
                onChange={(event) => setSourceId(event.target.value)}
                placeholder="mis. P0171"
              />
              <span className="text-xs text-muted-foreground">
                ID unik per jenis sumber, misalnya kode DTC.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Metadata — opsional</span>
              <Input
                value={metadata}
                onChange={(event) => setMetadata(event.target.value)}
                placeholder='{"brand":"Toyota","model":"Avanza"}'
              />
              <span className="text-xs text-muted-foreground">
                JSON object untuk filter retrieval, mis. brand/model/tahun.
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={upload.isPending}
              onClick={onClose}
            >
              Batal
            </Button>
            <Button type="submit" disabled={upload.isPending}>
              <HugeiconsIcon icon={FileUploadIcon} strokeWidth={2} />
              {upload.isPending ? 'Mengunggah...' : 'Upload dokumen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DetailDialogProps = {
  documentId: string;
  onClose: () => void;
  onDelete: (document: KnowledgeDocument) => void;
};

function DocumentDetailDialog({
  documentId,
  onClose,
  onDelete,
}: DetailDialogProps) {
  const { data: document, isLoading, isError, refetch } =
    useKnowledgeDocument(documentId);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Detail dokumen</DialogTitle>
          <DialogDescription>
            {document?.title ?? 'Memuat dokumen...'}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-6 w-full" />
            ))}
          </div>
        ) : isError || !document ? (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>Gagal memuat detail dokumen.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <Badge className={STATUS_META[document.status].className}>
                  {STATUS_META[document.status].label}
                </Badge>
              </dd>

              <dt className="text-muted-foreground">Jenis sumber</dt>
              <dd>{sourceLabel(document.sourceType)}</dd>

              <dt className="text-muted-foreground">ID sumber</dt>
              <dd>{document.sourceId || '—'}</dd>

              <dt className="text-muted-foreground">File</dt>
              <dd className="break-all">
                {document.fileName ?? '—'} · {formatFileSize(document.fileSize)}
              </dd>

              <dt className="text-muted-foreground">Chunk</dt>
              <dd className="tabular-nums">{document.chunkCount ?? 0}</dd>

              <dt className="text-muted-foreground">Diunggah</dt>
              <dd>{formatDateTime(document.createdAt)}</dd>

              <dt className="text-muted-foreground">Diperbarui</dt>
              <dd>{formatDateTime(document.updatedAt)}</dd>
            </dl>

            {document.errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {document.errorMsg}
              </div>
            )}

            <div>
              <p className="mb-1 text-xs font-medium">Metadata</p>
              <pre className="max-h-32 overflow-auto rounded-md bg-muted p-2 text-[0.625rem] leading-relaxed">
                {JSON.stringify(document.metadata ?? {}, null, 2)}
              </pre>
            </div>

            {document.ingestionLogs && document.ingestionLogs.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium">Riwayat ingestion</p>
                <ul className="flex flex-col divide-y rounded-md border">
                  {document.ingestionLogs.map((log) => (
                    <li key={log.id} className="flex flex-col gap-0.5 px-3 py-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium capitalize">
                          {log.status}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {log.chunkCount} chunk · {formatDateTime(log.runAt)}
                        </span>
                      </div>
                      {log.errorMsg && (
                        <span className="text-destructive">{log.errorMsg}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {document && (
            <PermissionGate require="knowledge.manage">
              <Button
                type="button"
                variant="destructive"
                onClick={() => onDelete(document)}
              >
                <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                Hapus dokumen
              </Button>
            </PermissionGate>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function KnowledgePage() {
  const { data: documents, isLoading, isError, refetch } = useKnowledgeDocuments();
  const deleteDocument = useDeleteKnowledgeDocument();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | KnowledgeStatus>('ALL');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeDocument | null>(null);

  const list = documents ?? [];
  const keyword = search.trim().toLowerCase();
  const statusCount = (status: KnowledgeStatus) =>
    list.filter((doc) => doc.status === status).length;

  const filtered = list.filter((doc) => {
    const matchStatus = statusFilter === 'ALL' || doc.status === statusFilter;
    const matchSearch =
      !keyword ||
      doc.title.toLowerCase().includes(keyword) ||
      (doc.fileName ?? '').toLowerCase().includes(keyword) ||
      (doc.sourceId ?? '').toLowerCase().includes(keyword) ||
      sourceLabel(doc.sourceType).toLowerCase().includes(keyword);
    return matchStatus && matchSearch;
  });

  const openDelete = (document: KnowledgeDocument) => {
    setDetailId(null);
    setDeleteTarget(document);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteDocument.mutateAsync(deleteTarget.id);
      toast.success(`Dokumen "${deleteTarget.title}" dihapus.`);
      if (detailId === deleteTarget.id) setDetailId(null);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Gagal menghapus dokumen. Coba lagi.'));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Knowledge Base</h1>
          <p className="text-sm text-muted-foreground">
            Dokumen referensi yang dipakai chatbot RAG AUTO untuk menjawab
            pertanyaan pengguna.
          </p>
        </div>
        <PermissionGate require="knowledge.manage">
          <Button onClick={() => setUploadOpen(true)}>
            <HugeiconsIcon icon={FileUploadIcon} strokeWidth={2} />
            Upload Dokumen
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(['READY', 'PROCESSING', 'FAILED'] as const).map((status) => (
          <Card key={status} size="sm">
            <CardHeader>
              <CardDescription>{STATUS_META[status].label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums">
                {isLoading ? '—' : statusCount(status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              {status === 'READY'
                ? 'Siap dipakai chatbot'
                : status === 'PROCESSING'
                  ? `Sedang diproses · ${statusCount('PENDING')} menunggu`
                  : 'Gagal diproses, cek detail'}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Daftar Dokumen
                  <Badge variant="secondary" className="tabular-nums">
                    {list.length}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {keyword || statusFilter !== 'ALL'
                    ? `${filtered.length} dari ${list.length} dokumen ditampilkan`
                    : 'Status diperbarui otomatis selama dokumen masih diproses.'}
                </CardDescription>
              </div>
              <div className="relative">
                <HugeiconsIcon
                  icon={Search01Icon}
                  strokeWidth={2}
                  className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari judul, file, ID sumber..."
                  aria-label="Cari dokumen"
                  className="w-full pl-8 sm:w-72"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {STATUS_FILTERS.map((filter) => (
                <Button
                  key={filter.value}
                  size="sm"
                  variant={statusFilter === filter.value ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(filter.value)}
                >
                  {filter.label}
                  <span className="tabular-nums opacity-70">
                    {filter.value === 'ALL'
                      ? list.length
                      : statusCount(filter.value)}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3].map((key) => (
                <Skeleton key={key} className="h-10 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Gagal memuat dokumen knowledge base.</span>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dokumen</TableHead>
                  <TableHead>Sumber</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Diunggah</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      <p>Belum ada dokumen knowledge base.</p>
                      <PermissionGate require="knowledge.manage">
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-3"
                          onClick={() => setUploadOpen(true)}
                        >
                          <HugeiconsIcon icon={FileUploadIcon} strokeWidth={2} />
                          Upload dokumen pertama
                        </Button>
                      </PermissionGate>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      <p>Tidak ada dokumen yang cocok dengan filter.</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={() => {
                          setSearch('');
                          setStatusFilter('ALL');
                        }}
                      >
                        Reset filter
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <div className="max-w-[20rem]">
                          <div className="truncate font-medium" title={doc.title}>
                            {doc.title}
                          </div>
                          <div className="truncate text-muted-foreground">
                            {doc.fileName ?? '—'} · {formatFileSize(doc.fileSize)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[13rem]">
                          <div className="truncate">
                            {sourceLabel(doc.sourceType)}
                          </div>
                          {doc.sourceId && (
                            <div className="truncate font-mono text-muted-foreground">
                              {doc.sourceId}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <Badge className={STATUS_META[doc.status].className}>
                            {STATUS_META[doc.status].label}
                          </Badge>
                          {(doc.status === 'READY' ||
                            doc.status === 'PROCESSING' ||
                            doc.status === 'ARCHIVED') && (
                            <span className="text-muted-foreground tabular-nums">
                              {doc.chunkCount ?? 0} chunk
                            </span>
                          )}
                          {doc.status === 'FAILED' && doc.errorMsg && (
                            <span
                              className="max-w-[12rem] truncate text-destructive"
                              title={doc.errorMsg}
                            >
                              {doc.errorMsg}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {formatDateTime(doc.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Lihat detail ${doc.title}`}
                            title="Detail"
                            onClick={() => setDetailId(doc.id)}
                          >
                            <HugeiconsIcon icon={ViewIcon} strokeWidth={2} />
                          </Button>
                          <PermissionGate require="knowledge.manage">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`Hapus dokumen ${doc.title}`}
                              title="Hapus"
                              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleteTarget(doc)}
                            >
                              <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                            </Button>
                          </PermissionGate>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {uploadOpen && (
        <UploadDocumentDialog onClose={() => setUploadOpen(false)} />
      )}

      {detailId && (
        <DocumentDetailDialog
          documentId={detailId}
          onClose={() => setDetailId(null)}
          onDelete={openDelete}
        />
      )}

      {deleteTarget && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus dokumen "{deleteTarget.title}"?</DialogTitle>
              <DialogDescription>
                Dokumen, seluruh chunk, dan file akan dihapus permanen. Chatbot
                tidak akan memakai isi dokumen ini lagi.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={deleteDocument.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteDocument.isPending}
                onClick={handleDelete}
              >
                {deleteDocument.isPending ? 'Menghapus...' : 'Hapus dokumen'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
