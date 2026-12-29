import { useState } from 'react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import CatalogFormDialog from '../components/CatalogFormDialog';
import PendingVehiclesTable from '../components/PendingVehiclesTable';
import PermissionGate from '../components/PermissionGate';
import ResolveVinDialog from '../components/ResolveVinDialog';
import VehicleCatalogTable from '../components/VehicleCatalogTable';
import VinRulesDialog from '../components/VinRulesDialog';
import { ALLOW_DEV_AUTH_BYPASS } from '../config/navigation';
import { getApiErrorMessage } from '../constants/vehicleCatalog';
import {
  useDeactivateVehicleCatalog,
  usePendingVehicles,
  useUpdateVehicleCatalog,
  useVehicleCatalogs,
} from '../hooks/useVehicleCatalog';
import { hasPermission, useCurrentAdmin } from '../services/authService';
import type {
  PendingVehicle,
  VehicleCatalog,
} from '../services/vehicleCatalogService';

type CatalogTab = 'catalog' | 'pending';

export default function VehicleCatalogPage() {
  const { data: currentAdmin } = useCurrentAdmin();
  const canManageCatalog =
    ALLOW_DEV_AUTH_BYPASS ||
    hasPermission(currentAdmin?.permissions, 'vehicle_catalog.manage');

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: CatalogTab =
    canManageCatalog && searchParams.get('tab') === 'pending'
      ? 'pending'
      : 'catalog';

  const [includeInactive, setIncludeInactive] = useState(false);

  // Sibling modal states (never nested inside another @base-ui DialogContent)
  const [isCatalogFormOpen, setIsCatalogFormOpen] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<VehicleCatalog | null>(
    null,
  );
  const [createBrandHint, setCreateBrandHint] = useState<string | undefined>(
    undefined,
  );
  const [isCreatingForResolve, setIsCreatingForResolve] = useState(false);

  const [vinRulesCatalog, setVinRulesCatalog] = useState<VehicleCatalog | null>(
    null,
  );
  const [catalogToDeactivate, setCatalogToDeactivate] =
    useState<VehicleCatalog | null>(null);

  const [vehicleToResolve, setVehicleToResolve] =
    useState<PendingVehicle | null>(null);
  const [selectedResolveCatalogId, setSelectedResolveCatalogId] = useState('');

  const catalogsQuery = useVehicleCatalogs({ includeInactive });
  const activeCatalogsQuery = useVehicleCatalogs(
    { includeInactive: false },
    canManageCatalog,
  );
  const pendingQuery = usePendingVehicles(canManageCatalog);

  const deactivateMutation = useDeactivateVehicleCatalog();
  const updateCatalogMutation = useUpdateVehicleCatalog();

  const pendingCount = pendingQuery.data?.length ?? 0;

  const setTab = (tab: CatalogTab) => {
    if (tab === 'pending') {
      setSearchParams({ tab: 'pending' });
    } else {
      setSearchParams({});
    }
  };

  const openCreateCatalog = () => {
    setEditingCatalog(null);
    setCreateBrandHint(undefined);
    setIsCreatingForResolve(false);
    setIsCatalogFormOpen(true);
  };

  const openEditCatalog = (catalog: VehicleCatalog) => {
    setEditingCatalog(catalog);
    setCreateBrandHint(undefined);
    setIsCreatingForResolve(false);
    setIsCatalogFormOpen(true);
  };

  const openCreateCatalogFromResolve = (brandHint?: string) => {
    setEditingCatalog(null);
    setCreateBrandHint(brandHint);
    setIsCreatingForResolve(true);
    setIsCatalogFormOpen(true);
  };

  const handleCatalogDialogOpenChange = (open: boolean) => {
    setIsCatalogFormOpen(open);
    if (!open) {
      setEditingCatalog(null);
      setCreateBrandHint(undefined);
      setIsCreatingForResolve(false);
    }
  };

  const handleCatalogSaved = (saved: VehicleCatalog) => {
    if (isCreatingForResolve) {
      setSelectedResolveCatalogId(saved.id);
    }
  };

  const handleOpenResolve = (vehicle: PendingVehicle) => {
    setSelectedResolveCatalogId('');
    setVehicleToResolve(vehicle);
  };

  const handleResolveDialogOpenChange = (open: boolean) => {
    if (!open && !isCreatingForResolve) {
      setVehicleToResolve(null);
      setSelectedResolveCatalogId('');
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!catalogToDeactivate) return;
    try {
      await deactivateMutation.mutateAsync(catalogToDeactivate.id);
      toast.success(
        `${catalogToDeactivate.brand} ${catalogToDeactivate.model} ${catalogToDeactivate.variant} dinonaktifkan.`,
      );
      setCatalogToDeactivate(null);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Gagal menonaktifkan katalog kendaraan.'),
      );
    }
  };

  const handleReactivate = async (catalog: VehicleCatalog) => {
    try {
      await updateCatalogMutation.mutateAsync({
        id: catalog.id,
        input: { isActive: true },
      });
      toast.success(
        `${catalog.brand} ${catalog.model} ${catalog.variant} diaktifkan kembali.`,
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Gagal mengaktifkan kembali katalog.'),
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Katalog Kendaraan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola spesifikasi resmi kendaraan, aturan prefix VIN, dan kurasi
            antrean PENDING_CATALOG.
          </p>
        </div>

        <PermissionGate require="vehicle_catalog.manage">
          <Button onClick={openCreateCatalog}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            Tambah Katalog
          </Button>
        </PermissionGate>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          variant={activeTab === 'catalog' ? 'default' : 'outline'}
          onClick={() => setTab('catalog')}
        >
          Master Katalog
        </Button>
        {canManageCatalog && (
          <Button
            size="sm"
            variant={activeTab === 'pending' ? 'default' : 'outline'}
            onClick={() => setTab('pending')}
            className="gap-1.5"
          >
            <span>Antrean Verifikasi VIN</span>
            {pendingCount > 0 && (
              <Badge
                variant={activeTab === 'pending' ? 'secondary' : 'outline'}
                className={
                  activeTab === 'pending'
                    ? undefined
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }
              >
                {pendingCount}
              </Badge>
            )}
          </Button>
        )}
      </div>

      {activeTab === 'catalog' ? (
        <VehicleCatalogTable
          catalogs={catalogsQuery.data ?? []}
          isLoading={catalogsQuery.isLoading}
          isError={catalogsQuery.isError}
          errorMessage={
            catalogsQuery.isError
              ? getApiErrorMessage(
                  catalogsQuery.error,
                  'Gagal memuat master katalog kendaraan.',
                )
              : undefined
          }
          includeInactive={includeInactive}
          onIncludeInactiveChange={setIncludeInactive}
          onRetry={() => catalogsQuery.refetch()}
          onEdit={openEditCatalog}
          onManageVinRules={setVinRulesCatalog}
          onRequestDeactivate={setCatalogToDeactivate}
          onReactivate={handleReactivate}
          canManage={canManageCatalog}
          isStatusMutating={
            deactivateMutation.isPending || updateCatalogMutation.isPending
          }
        />
      ) : (
        <PendingVehiclesTable
          vehicles={pendingQuery.data ?? []}
          isLoading={pendingQuery.isLoading}
          isError={pendingQuery.isError}
          errorMessage={
            pendingQuery.isError
              ? getApiErrorMessage(
                  pendingQuery.error,
                  'Gagal memuat antrean verifikasi VIN.',
                )
              : undefined
          }
          onRetry={() => pendingQuery.refetch()}
          onResolve={handleOpenResolve}
          canManage={canManageCatalog}
        />
      )}

      {canManageCatalog && (
        <>
          {/* Sibling Dialog 1: Tambah / Edit Katalog */}
          <CatalogFormDialog
            open={isCatalogFormOpen}
            onOpenChange={handleCatalogDialogOpenChange}
            initialCatalog={editingCatalog}
            initialBrandHint={createBrandHint}
            onSaved={handleCatalogSaved}
          />

          {/* Sibling Dialog 2: Kelola Aturan Prefix VIN */}
          <VinRulesDialog
            catalog={vinRulesCatalog}
            onOpenChange={(open) => {
              if (!open) setVinRulesCatalog(null);
            }}
          />

          {/* Sibling Dialog 3: Resolusi Kendaraan PENDING_CATALOG */}
          <ResolveVinDialog
            vehicle={vehicleToResolve}
            open={vehicleToResolve !== null && !isCatalogFormOpen}
            onOpenChange={handleResolveDialogOpenChange}
            activeCatalogs={activeCatalogsQuery.data ?? []}
            selectedCatalogId={selectedResolveCatalogId}
            onSelectCatalogId={setSelectedResolveCatalogId}
            onRequestCreateCatalog={openCreateCatalogFromResolve}
          />

          {/* Sibling Dialog 4: Konfirmasi Soft-Deactivate */}
          <Dialog
            open={catalogToDeactivate !== null}
            onOpenChange={(open) => {
              if (!open) setCatalogToDeactivate(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nonaktifkan entri katalog?</DialogTitle>
                <DialogDescription>
                  {catalogToDeactivate
                    ? `${catalogToDeactivate.brand} ${catalogToDeactivate.model} ${catalogToDeactivate.variant} akan disembunyikan dari daftar pilihan driver baru. Data kendaraan existing milik driver tetap aman dan tidak dihapus.`
                    : ''}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={deactivateMutation.isPending}
                  onClick={() => setCatalogToDeactivate(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={deactivateMutation.isPending || !catalogToDeactivate}
                  onClick={handleConfirmDeactivate}
                >
                  {deactivateMutation.isPending ? 'Menyimpan...' : 'Nonaktifkan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
