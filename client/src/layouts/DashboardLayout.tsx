import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import DashboardSidebar from "../features/dashboard/components/DashboardSidebar";

import DashboardHeader from "../features/dashboard/components/DashboardHeader";

import NetworkStatusBanner from "../components/common/NetworkStatusBanner";
import RealtimeStatusNotice from "../components/common/RealtimeStatusNotice";

import { cn } from "../lib/utils";

const SIDEBAR_STORAGE_KEY =
  "queueless-sidebar-collapsed";

const DESKTOP_BREAKPOINT =
  "(min-width: 1024px)";

const getInitialSidebarState = (): boolean => {
  try {
    return (
      localStorage.getItem(
        SIDEBAR_STORAGE_KEY,
      ) === "true"
    );
  } catch {
    return false;
  }
};

const DashboardLayout = () => {
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(getInitialSidebarState);

  const mobileDialogRef =
    useRef<HTMLDialogElement>(null);

  const mainContentRef =
    useRef<HTMLElement>(null);

  // --------------------------------------------------
  // Persist sidebar preference
  // --------------------------------------------------

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        String(isSidebarCollapsed),
      );
    } catch {
      // Sidebar remains functional when
      // browser storage is unavailable.
    }
  }, [isSidebarCollapsed]);

  // --------------------------------------------------
  // Mobile navigation
  // --------------------------------------------------

  const openMobileMenu = () => {
    const dialog = mobileDialogRef.current;

    if (
      window.matchMedia(
        DESKTOP_BREAKPOINT,
      ).matches
    ) {
      return;
    }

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

  // --------------------------------------------------
  // Route changes
  // --------------------------------------------------

  useEffect(() => {
    const dialog = mobileDialogRef.current;

    if (dialog?.open) {
      dialog.close();
    }

    mainContentRef.current?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  // --------------------------------------------------
  // Responsive navigation
  // --------------------------------------------------

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      DESKTOP_BREAKPOINT,
    );

    const handleResize = (
      event: MediaQueryListEvent,
    ) => {
      if (
        event.matches &&
        mobileDialogRef.current?.open
      ) {
        mobileDialogRef.current.close();
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleResize,
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize,
      );
    };
  }, []);

  // --------------------------------------------------
  // Accessible skip navigation
  // --------------------------------------------------

  const focusMainContent = () => {
    mainContentRef.current?.focus({
      preventScroll: true,
    });
  };

  return (
    <div className="flex h-dvh min-w-0 overflow-hidden bg-gray-50">
      {/* Keyboard accessibility */}

      <a
        href="#dashboard-main-content"
        onClick={(event) => {
          event.preventDefault();

          focusMainContent();
        }}
        className="sr-only z-50 rounded-lg bg-emerald-600 px-4 py-3 font-medium text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}

      <aside
        aria-label="Dashboard sidebar"
        className={cn(
          "hidden h-full shrink-0 overflow-hidden border-r border-gray-200 bg-white transition-[width] duration-300 motion-reduce:transition-none lg:block",
          isSidebarCollapsed
            ? "w-20"
            : "w-64",
        )}
      >
        <DashboardSidebar
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() =>
            setIsSidebarCollapsed(
              (previous) => !previous,
            )
          }
        />
      </aside>

      {/* Mobile navigation drawer */}

      <dialog
        ref={mobileDialogRef}
        aria-label="Mobile dashboard navigation"
        onCancel={(event) => {
          event.preventDefault();

          closeMobileMenu();
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget
          ) {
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

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0">
          <DashboardHeader
            onOpenMobileMenu={openMobileMenu}
          />
        </div>

        <main
          ref={mainContentRef}
          id="dashboard-main-content"
          tabIndex={-1}
          className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain focus:outline-none"
        >
          <div className="mx-auto w-full min-w-0 max-w-[1600px] px-3 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <NetworkStatusBanner />

            <RealtimeStatusNotice />

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
