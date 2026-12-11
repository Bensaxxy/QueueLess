import { useEffect, useRef, useState } from "react";

import { Outlet, useLocation } from "react-router-dom";

import DashboardSidebar from "../features/dashboard/components/DashboardSidebar";

import DashboardHeader from "../features/dashboard/components/DashboardHeader";

import { cn } from "../lib/utils";

const SIDEBAR_STORAGE_KEY = "queueless-sidebar-collapsed";

const getInitialSidebarState = (): boolean => {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const DashboardLayout = () => {
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    getInitialSidebarState,
  );

  const mobileDialogRef = useRef<HTMLDialogElement>(null);

  const mainContentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isSidebarCollapsed));
    } catch {
      // Sidebar still works when storage is unavailable.
    }
  }, [isSidebarCollapsed]);

  const openMobileMenu = () => {
    const dialog = mobileDialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeMobileMenu = () => {
    const dialog = mobileDialogRef.current;

    if (dialog?.open) {
      dialog.close();
    }
  };

  useEffect(() => {
    const dialog = mobileDialogRef.current;

    if (dialog?.open) {
      dialog.close();
    }

    mainContentRef.current?.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        const dialog = mobileDialogRef.current;

        if (dialog?.open) {
          dialog.close();
        }
      }
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-50">
      {/* Desktop sidebar */}

      <aside
        className={cn(
          "hidden h-full shrink-0 overflow-hidden border-r border-gray-200 bg-white transition-[width] duration-300 motion-reduce:transition-none lg:block",
          isSidebarCollapsed ? "w-20" : "w-64",
        )}
      >
        <DashboardSidebar
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() =>
            setIsSidebarCollapsed((previous) => !previous)
          }
        />
      </aside>

      {/* Mobile navigation drawer */}

      <dialog
        ref={mobileDialogRef}
        aria-label="Mobile dashboard navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMobileMenu();
          }
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-hidden border-0 bg-white p-0 shadow-2xl backdrop:bg-black/40"
      >
        <DashboardSidebar
          mobile
          onClose={closeMobileMenu}
          onNavigate={closeMobileMenu}
        />
      </dialog>

      {/* Main application area */}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardHeader onOpenMobileMenu={openMobileMenu} />

        <main
          ref={mainContentRef}
          id="dashboard-main-content"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
