import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logout01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  ALLOW_DEV_AUTH_BYPASS,
  getAllowedNavItems,
} from '../config/navigation';
import { useAuthStorageSync } from '../hooks/useAuthStorageSync';
import { useOverview } from '../hooks/useOverview';
import {
  hasPermission,
  logout,
  useCurrentAdmin,
} from '../services/authService';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  useAuthStorageSync();
  const { data: currentAdmin } = useCurrentAdmin();

  const visibleMenuItems = getAllowedNavItems(
    currentAdmin ?? null,
    ALLOW_DEV_AUTH_BYPASS,
  );
  const canViewOverview =
    ALLOW_DEV_AUTH_BYPASS ||
    hasPermission(currentAdmin?.permissions, 'admin.view');
  const { data: overviewStats } = useOverview(canViewOverview);
  const pendingCatalogCount = overviewStats?.pendingCatalogVehicles ?? 0;

  const activeRoles =
    currentAdmin?.roles && currentAdmin.roles.length > 0
      ? currentAdmin.roles
      : currentAdmin?.role
        ? [currentAdmin.role.toLowerCase()]
        : [];

  const handleLogout = () => {
    void logout((path) => navigate(path, { replace: true }));
  };

  return (
    <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarHeader>
          <div className="px-2 py-3 text-lg font-bold">Admin AUTO</div>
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
                      {item.showPendingCatalogBadge &&
                        canViewOverview &&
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
        <header className="flex h-14 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h2 className="font-semibold">Admin Panel</h2>
          </div>

          {currentAdmin && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden max-w-[12rem] truncate text-xs font-medium text-foreground sm:inline">
                {currentAdmin.name}
              </span>
              <div className="flex items-center gap-1">
                {activeRoles.slice(0, 2).map((roleName) => (
                  <Badge
                    key={roleName}
                    variant="secondary"
                    className="font-mono"
                  >
                    {roleName}
                  </Badge>
                ))}
                {activeRoles.length > 2 && (
                  <Badge variant="outline" className="tabular-nums">
                    +{activeRoles.length - 2}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
