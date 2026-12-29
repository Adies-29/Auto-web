import { useMemo, useState } from 'react';
import {
  Edit02Icon,
  Key01Icon,
  Search01Icon,
  SparklesIcon,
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
import { Input } from '@/components/ui/input';
import {
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { numberFormat } from '../constants/overview';
import {
  FUEL_TYPE_OPTIONS,
  FUEL_TYPE_SHORT_LABEL,
  VISION_CLASS_NAMES,
} from '../constants/vehicleCatalog';
import type { FuelType, VehicleCatalog } from '../services/vehicleCatalogService';

const ROWS_PER_PAGE = 10;

const FILTER_SELECT_CLASS =
  'h-7 rounded-md border border-input bg-input/20 px-2 py-0.5 text-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30';

type VehicleCatalogTableProps = {
  catalogs: VehicleCatalog[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  includeInactive: boolean;
  onIncludeInactiveChange: (next: boolean) => void;
  onRetry: () => void;
  onEdit: (catalog: VehicleCatalog) => void;
  onManageVinRules: (catalog: VehicleCatalog) => void;
  onRequestDeactivate: (catalog: VehicleCatalog) => void;
  onReactivate: (catalog: VehicleCatalog) => void;
  canManage?: boolean;
  isStatusMutating?: boolean;
};

export default function VehicleCatalogTable({
  catalogs,
  isLoading,
  isError,
  errorMessage,
  includeInactive,
  onIncludeInactiveChange,
  onRetry,
  onEdit,
  onManageVinRules,
  onRequestDeactivate,
  onReactivate,
  canManage = true,
  isStatusMutating = false,
}: VehicleCatalogTableProps) {
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [fuelFilter, setFuelFilter] = useState<'ALL' | FuelType>('ALL');
  const [visionFilter, setVisionFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const brandOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of catalogs) {
      if (item.brand) set.add(item.brand);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [catalogs]);

  const filteredCatalogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return catalogs.filter((item) => {
      if (!includeInactive && !item.isActive) return false;
      if (brandFilter !== 'ALL' && item.brand !== brandFilter) return false;
      if (fuelFilter !== 'ALL' && item.fuelType !== fuelFilter) return false;
      if (visionFilter === 'CONNECTED' && !item.visionClassName) return false;
      if (visionFilter === 'NONE' && item.visionClassName) return false;
      if (
        visionFilter !== 'ALL' &&
        visionFilter !== 'CONNECTED' &&
        visionFilter !== 'NONE' &&
        item.visionClassName !== visionFilter
      ) {
        return false;
      }

      if (!keyword) return true;
      return `${item.brand} ${item.model} ${item.variant} ${item.engineCapacityCc} ${item.visionClassName ?? ''}`
        .toLowerCase()
        .includes(keyword);
    });
  }, [catalogs, includeInactive, brandFilter, fuelFilter, visionFilter, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCatalogs.length / ROWS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const visibleCatalogs = filteredCatalogs.slice(start, start + ROWS_PER_PAGE);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Daftar Master Katalog Kendaraan</CardTitle>
              <CardDescription>
                {filteredCatalogs.length} dari {catalogs.length} varian katalog
                ditampilkan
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
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari merek, model, varian..."
                className="w-full pl-8 sm:w-64"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Merek"
              value={brandFilter}
              onChange={(e) => {
                setBrandFilter(e.target.value);
                setPage(1);
              }}
              className={FILTER_SELECT_CLASS}
            >
              <option value="ALL">Semua Merek</option>
              {brandOptions.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Bahan Bakar"
              value={fuelFilter}
              onChange={(e) => {
                setFuelFilter(e.target.value as 'ALL' | FuelType);
                setPage(1);
              }}
              className={FILTER_SELECT_CLASS}
            >
              <option value="ALL">Semua BBM</option>
              {FUEL_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {FUEL_TYPE_SHORT_LABEL[opt.value]}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter AI Vision"
              value={visionFilter}
              onChange={(e) => {
                setVisionFilter(e.target.value);
                setPage(1);
              }}
              className={FILTER_SELECT_CLASS}
            >
              <option value="ALL">Semua Label AI Vision</option>
              <option value="CONNECTED">Terhubung AI Vision</option>
              <option value="NONE">Tanpa Label AI Vision</option>
              {VISION_CLASS_NAMES.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>

            <label className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={includeInactive}
                onChange={(e) => {
                  onIncludeInactiveChange(e.target.checked);
                  setPage(1);
                }}
                className="size-3.5 accent-primary"
              />
              <span>Tampilkan Nonaktif</span>
            </label>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-44 w-full" />
        ) : isError ? (
          <div className="flex flex-col items-start gap-3 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>{errorMessage ?? 'Gagal memuat daftar katalog kendaraan.'}</span>
            <Button size="sm" variant="outline" onClick={onRetry}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Merek & Model</TableHead>
                <TableHead>Varian</TableHead>
                <TableHead>Kapasitas</TableHead>
                <TableHead>BBM & Transmisi</TableHead>
                <TableHead>Label AI Vision</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-right">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleCatalogs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 7 : 6}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Tidak ada entri katalog yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              ) : (
                visibleCatalogs.map((catalog) => (
                  <TableRow key={catalog.id}>
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {catalog.brand}
                      </div>
                      <div className="text-muted-foreground">
                        {catalog.model}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {catalog.variant}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {numberFormat.format(catalog.engineCapacityCc)} cc
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span>{FUEL_TYPE_SHORT_LABEL[catalog.fuelType]}</span>
                      {catalog.transmission && (
                        <span> • {catalog.transmission}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {catalog.visionClassName ? (
                        <Badge
                          variant="outline"
                          className="bg-blue-500/10 text-blue-700 dark:text-blue-300"
                        >
                          <HugeiconsIcon
                            icon={SparklesIcon}
                            strokeWidth={2}
                            className="size-2.5"
                          />
                          {catalog.visionClassName}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          catalog.isActive
                            ? 'bg-emerald-600/10 text-emerald-700'
                            : 'bg-muted text-muted-foreground'
                        }
                      >
                        {catalog.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => onManageVinRules(catalog)}
                            title="Kelola aturan prefix VIN"
                          >
                            <HugeiconsIcon icon={Key01Icon} strokeWidth={2} />
                            Rule VIN
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => onEdit(catalog)}
                            title="Edit katalog"
                          >
                            <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
                            Edit
                          </Button>
                          {catalog.isActive ? (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isStatusMutating}
                              onClick={() => onRequestDeactivate(catalog)}
                            >
                              Nonaktifkan
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isStatusMutating}
                              onClick={() => onReactivate(catalog)}
                            >
                              Aktifkan
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {!isLoading && !isError && filteredCatalogs.length > ROWS_PER_PAGE && (
        <div className="flex items-center justify-center p-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => currentPage > 1 && setPage(currentPage - 1)}
                text="Sebelumnya"
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  isActive={p === currentPage}
                  onClick={() => setPage(p)}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  currentPage < totalPages && setPage(currentPage + 1)
                }
                text="Selanjutnya"
              />
            </PaginationItem>
          </PaginationContent>
        </div>
      )}
    </Card>
  );
}
