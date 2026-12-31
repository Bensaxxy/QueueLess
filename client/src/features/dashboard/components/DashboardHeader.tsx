import { useLocation } from "react-router-dom";

import { Menu } from "lucide-react";

import { useRealtimeConnection } from "../../../providers/RealtimeProvider";

import { useNetworkStatus } from "../../../hooks/useNetworkStatus";

import DashboardAccountMenu from "./DashboardAccountMenu";

import { getDashboardPageTitle } from "../constants/navigation.constants";
import NotificationBell from "../../notifications/components/NotificationBell";
import { useEffect } from "react";
import { useBusinessWorkspaces } from "../../team/hooks/useTeamManagement";

const ACTIVE_BUSINESS_KEY = "queueless.activeBusinessId";

interface DashboardHeaderProps {
  onOpenMobileMenu: () => void;
}

const DashboardHeader = ({ onOpenMobileMenu }: DashboardHeaderProps) => {
  const location = useLocation();
  const { isReady, isConnected } = useRealtimeConnection();
  const { isOnline } = useNetworkStatus();
  const workspacesQuery = useBusinessWorkspaces();
  const workspaces = workspacesQuery.data ?? [];
  let storedBusinessId: string | null = null;
  try { storedBusinessId = localStorage.getItem(ACTIVE_BUSINESS_KEY); } catch { /* Selector still works in memory. */ }
  const selectedBusinessId = (storedBusinessId && workspaces.some((workspace) => workspace.id === storedBusinessId)
    ? storedBusinessId
    : workspaces[0]?.id) ?? "";

  useEffect(() => {
    if (selectedBusinessId && selectedBusinessId !== storedBusinessId) {
      try {
        localStorage.setItem(ACTIVE_BUSINESS_KEY, selectedBusinessId);
        window.location.reload();
      } catch { /* Server chooses its safe default. */ }
    }
  }, [selectedBusinessId, storedBusinessId]);

  const changeWorkspace = (businessId: string) => {
    if (!businessId || businessId === selectedBusinessId) return;
    try { localStorage.setItem(ACTIVE_BUSINESS_KEY, businessId); } catch { /* Reload still changes server context when storage is available. */ }
    window.location.reload();
  };

  const pageTitle = getDashboardPageTitle(location.pathname);

  const realtimeLabel = !isOnline
    ? "Offline"
    : isReady
      ? "Online"
      : isConnected
        ? "Connecting"
        : "Reconnecting";

  const realtimeTone = !isOnline
    ? "bg-red-500"
    : isReady
      ? "bg-emerald-500"
      : "bg-amber-500";

  return (
    <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          aria-haspopup="dialog"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 transition hover:bg-gray-100 lg:hidden"
        >
          <Menu size={23} />
        </button>

        <h2 className="truncate text-base font-semibold text-gray-900 sm:text-lg">
          {pageTitle}
        </h2>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {workspaces.length > 1 && (
          <label className="sr-only" htmlFor="business-workspace-select">Business workspace</label>
        )}
        {workspaces.length > 1 && (
          <select
            id="business-workspace-select"
            aria-label="Business workspace"
            value={selectedBusinessId}
            onChange={(event) => changeWorkspace(event.target.value)}
            className="max-w-36 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-medium text-gray-700 sm:max-w-56 sm:px-3 sm:text-sm"
          >
            {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
          </select>
        )}
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 text-xs font-medium text-gray-600 sm:text-sm"
          title={`QueueLess live updates: ${realtimeLabel.toLowerCase()}`}
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${realtimeTone} ${isReady ? "motion-safe:animate-pulse" : ""}`}
          />
          <span>{realtimeLabel}</span>
        </span>

        <NotificationBell />

        <div className="h-8 w-px bg-gray-200" />

        <DashboardAccountMenu />
      </div>
    </header>
  );
};

export default DashboardHeader;
