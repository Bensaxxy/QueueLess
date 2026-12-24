import { useEffect, useRef, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { useMutation } from "@tanstack/react-query";

import { toast } from "sonner";

import { ChevronDown, Settings, LogOut, LoaderCircle } from "lucide-react";

import { useAuthStore } from "../../auth/stores/auth.store";

import { signOut } from "../../auth/services/auth-session.service";

import { getApiError } from "../../../lib/api-error";
import { APP_ROUTES } from "../../../routes/route.constants";
import AccountAvatar from "../../account/components/AccountAvatar";

const DashboardAccountMenu = () => {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [isOpen, setIsOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const logoutMutation = useMutation({
    mutationFn: () => signOut(),

    retry: false,

    onSuccess: () => {
      setIsOpen(false);

      toast.success("You have been signed out successfully.");

      navigate(APP_ROUTES.LOGIN, {
        replace: true,
      });
    },

    onError: (error) => {
      toast.error(getApiError(error).message);
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!user) {
    return null;
  }

  // const initials =
  //   `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-controls="dashboard-account-menu"
        aria-label="Account options"
        className="flex items-center gap-3 rounded-xl p-1.5 text-left transition hover:bg-gray-50"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
          {user && (
            <AccountAvatar
              firstName={user.firstName}
              lastName={user.lastName}
              avatarUrl={user.avatarUrl}
              size="sm"
            />
          )}
        </div>

        <div className="hidden min-w-0 sm:block">
          {user && (
            <span className="truncate text-sm font-semibold text-gray-900">
              {user.firstName} {user.lastName}
            </span>
          )}

          <p className="text-xs text-gray-500">Business owner</p>
        </div>

        <ChevronDown
          size={16}
          className={`hidden text-gray-400 transition-transform sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          id="dashboard-account-menu"
          className="absolute right-0 top-full z-50 mt-3 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
        >
          <div className="border-b border-gray-100 px-4 py-4">
            <p className="truncate text-sm font-semibold text-gray-900">
              {fullName}
            </p>

            <p className="mt-1 truncate text-xs text-gray-500">{user.email}</p>
          </div>

          <div className="space-y-1 p-2">
            <Link
              to={APP_ROUTES.SETTINGS}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
            >
              <Settings size={18} />
              Business settings
            </Link>

            <button
              type="button"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              {logoutMutation.isPending ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LogOut size={18} />
              )}

              {logoutMutation.isPending ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardAccountMenu;
