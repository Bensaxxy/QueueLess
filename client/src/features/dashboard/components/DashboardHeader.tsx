import { useLocation } from "react-router-dom";

import { Bell, Menu } from "lucide-react";

import DashboardAccountMenu from "./DashboardAccountMenu";

import { getDashboardPageTitle } from "../constants/navigation.constants";

interface DashboardHeaderProps {
  onOpenMobileMenu: () => void;
}

const DashboardHeader = ({ onOpenMobileMenu }: DashboardHeaderProps) => {
  const location = useLocation();

  const pageTitle = getDashboardPageTitle(location.pathname);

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
        {/* Notifications will be enabled in Phase 5 */}

        <button
          type="button"
          disabled
          title="Notifications coming soon"
          aria-label="Notifications coming soon"
          className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-xl text-gray-400"
        >
          <Bell size={21} strokeWidth={1.8} />
        </button>

        <div className="h-8 w-px bg-gray-200" />

        <DashboardAccountMenu />
      </div>
    </header>
  );
};

export default DashboardHeader;
