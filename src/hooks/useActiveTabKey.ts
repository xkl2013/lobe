import { useActiveWorkspaceSlug } from '@/business/client/hooks/useActiveWorkspaceSlug';
import { usePathname, useSearchParams } from '@/libs/router/navigation';
import { ProfileTabs, SettingsTabs, SidebarTabKey } from '@/store/global/initialState';

const TAB_ROUTE_ALIASES: Partial<Record<string, SidebarTabKey>> = {
  page: SidebarTabKey.Pages,
};

/**
 * Returns the active tab key (chat/market/settings/...)
 * React Router version for SPA
 */
export const useActiveTabKey = () => {
  const pathname = usePathname();
  const activeWorkspaceSlug = useActiveWorkspaceSlug();
  const segments = pathname.split('/').filter(Boolean);
  const routeSegment =
    activeWorkspaceSlug && segments[0] === activeWorkspaceSlug ? segments[1] : segments[0];

  if (!routeSegment) return SidebarTabKey.Home;

  return TAB_ROUTE_ALIASES[routeSegment] || (routeSegment as SidebarTabKey);
};

/**
 * Returns the active setting page key (?active=common/sync/agent/...)
 * React Router version for SPA
 */
export const useActiveSettingsKey = () => {
  const [searchParams] = useSearchParams();
  const tabs = searchParams.get('active');
  if (!tabs) return SettingsTabs.Appearance;
  return tabs as SettingsTabs;
};

/**
 * Returns the active profile page key (profile/security/stats/...)
 * React Router version for SPA
 */
export const useActiveProfileKey = () => {
  const pathname = usePathname();

  const tabs = pathname.split('/').at(-1);

  if (tabs === 'profile') return ProfileTabs.Profile;

  return tabs as ProfileTabs;
};
