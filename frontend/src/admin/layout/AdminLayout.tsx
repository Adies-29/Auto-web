import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Analytics01Icon,
  Car02Icon,
  Comment01Icon,
  DashboardSquare02Icon,
  BookUploadIcon,
  Logout01Icon,
  Settings01Icon,
  Tag01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useOverview } from '../hooks/useOverview';
import {
  canManageVehicleCatalog,
  logout,
  useCurrentAdmin,
} from '../services/authService';

const baseMenuItems = [
  { label: 'Overview', url: '/admin', icon: DashboardSquare02Icon },
  { label: 'Analytics', url: '/admin/analytics', icon: Analytics01Icon },
  { label: 'Ulasan', url: '/admin/reviews', icon: Comment01Icon },
  { label: 'Pengguna', url: '/admin/users', icon: UserGroupIcon },
  { label: 'Knowledge', url: '/admin/knowledge', icon: BookUploadIcon },
  {
    label: 'Katalog Kendaraan',
    url: '/admin/vehicle-catalog',
    icon: Car02Icon,
    requiresCatalogPermission: true,
  },
  // { label: 'Model AI', url: '/admin/models', icon: AiBrain01Icon },
  { label: 'Settings', url: '/admin/settings', icon: Settings01Icon },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: currentAdmin } = useCurrentAdmin();
  const canViewCatalog = canManageVehicleCatalog(
    currentAdmin ?? null,
    import.meta.env.DEV,
  );
  const { data: overviewStats } = useOverview();
  const pendingCatalogCount = overviewStats?.pendingCatalogVehicles ?? 0;

  const visibleMenuItems = baseMenuItems.filter(
    (item) => !item.requiresCatalogPermission || canViewCatalog,
  );

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarHeader>
          <div className="px-2 py-3 font-bold text-lg">Admin AUTO</div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleMenuItems.map((item) => {
                  const isActive =
                    item.url === '/admin'
                      ? location.pathname === '/admin'
                      : location.pathname.startsWith(item.url);

                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton 
                        isActive={isActive}
                        render={<Link to={item.url} />}
                      >
                        <HugeiconsIcon icon={item.icon} strokeWidth={2} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.requiresCatalogPermission &&
                        pendingCatalogCount > 0 && (
                          <SidebarMenuBadge className="bg-amber-500/15 text-amber-800 dark:text-amber-300">
                            {pendingCatalogCount}
                          </SidebarMenuBadge>
                        )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate('/')}
              >
                Lihat Landing
              </Button>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout}>
                <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <h2 className="font-semibold">Admin Panel</h2>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
