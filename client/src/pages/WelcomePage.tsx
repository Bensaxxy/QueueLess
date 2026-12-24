import { useEffect, useRef, useState } from "react";

import {
  Building2,
  ChevronDown,
  ListOrdered,
  LogOut,
  Monitor,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";

import { motion, AnimatePresence } from "motion/react";

import { Navigate, useNavigate } from "react-router-dom";

import { toast } from "sonner";

import Logo from "../components/common/Logo";

import Button from "../components/ui/Button";

import { useAuthStore } from "../features/auth/stores/auth.store";

import { useLogout } from "../features/auth/hooks/useLogout";

import { getApiError } from "../lib/api-error";
import { useBusiness } from "../features/business/hooks/useBusiness";
import { APP_ROUTES } from "../routes/route.constants";
const onboardingSteps = [
  {
    icon: Building2,

    title: "Set up your business",

    description: "Add your business name and information.",
  },
  {
    icon: ListOrdered,

    title: "Create your first queue",

    description: "Configure how customers join and wait.",
  },
  {
    icon: QrCode,

    title: "Share your queue",

    description: "Let customers join using a link or QR code.",
  },
];

export default function WelcomePage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const logoutMutation = useLogout();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [logoutMode, setLogoutMode] = useState<"current" | "all" | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const isLoggingOut = logoutMutation.isPending;

  const businessQuery = useBusiness();

  // Close the account menu when
  // clicking outside it or pressing Escape.

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);

        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  // Native modal dialog provides
  // focus trapping and background isolation.

  useEffect(() => {
    const dialog = dialogRef.current;

    if (logoutMode && !dialog?.open) {
      dialog?.showModal();
    }

    if (!logoutMode && dialog?.open) {
      dialog.close();
    }
  }, [logoutMode]);

  const openLogoutDialog = (mode: "current" | "all") => {
    setIsMenuOpen(false);

    setLogoutMode(mode);
  };

  const closeLogoutDialog = () => {
    if (isLoggingOut) {
      return;
    }

    setLogoutMode(null);

    menuButtonRef.current?.focus();
  };

  const handleLogout = async () => {
    if (!logoutMode) {
      return;
    }

    const allDevices = logoutMode === "all";

    try {
      await logoutMutation.mutateAsync(allDevices);

      toast.success(
        allDevices ? "Signed out of all devices" : "Signed out successfully",
      );

      navigate(APP_ROUTES.LOGIN, {
        replace: true,
      });
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  if (!user) {
    return null;
  }

  const fullName = `${user.firstName} ${user.lastName}`;

  const initials =
    `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  const roleLabel = user.role === "ADMIN" ? "Administrator" : "Business owner";

  if (businessQuery.isSuccess && businessQuery.data) {
    return <Navigate to={APP_ROUTES.DASHBOARD} replace />;
  }

  return (
    <div className="min-h-dvh bg-background">
      {/* Workspace header */}

      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo />

          {/* Account menu */}

          <div ref={menuRef} className="relative">
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Account options"
              aria-expanded={isMenuOpen}
              aria-controls="account-options"
              onClick={() => setIsMenuOpen((previous) => !previous)}
              className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-gray-50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-100 text-sm font-semibold text-primary-800">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-40 truncate text-sm font-semibold">
                  {fullName}
                </p>

                <p className="mt-0.5 text-xs text-muted">{roleLabel}</p>
              </div>

              <ChevronDown
                size={16}
                className={`text-muted transition-transform ${
                  isMenuOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  id="account-options"
                  initial={{
                    opacity: 0,
                    y: -5,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -5,
                  }}
                  transition={{
                    duration: 0.15,
                  }}
                  className="absolute right-0 top-full mt-3 w-72 max-w-[calc(100vw-40px)] overflow-hidden rounded-2xl border border-border bg-white shadow-card"
                >
                  <div className="border-b border-border p-4">
                    <p className="truncate text-sm font-semibold">{fullName}</p>

                    <p className="mt-1 truncate text-xs text-muted">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => openLogoutDialog("current")}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-gray-50"
                    >
                      <LogOut size={17} className="text-muted" />
                      Sign out
                    </button>

                    <button
                      type="button"
                      onClick={() => openLogoutDialog("all")}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-danger transition-colors hover:bg-red-50"
                    >
                      <Monitor size={17} />
                      Sign out of all devices
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Workspace content */}

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        {/* Welcome banner */}

        <motion.section
          initial={{
            opacity: 0,
            y: 12,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.4,
          }}
          className="relative overflow-hidden rounded-3xl bg-primary-900 p-7 text-white sm:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-24 h-80 w-80 rounded-full border border-white/10"
          />

          <div className="relative">
            <p className="text-xs font-medium uppercase tracking-widest text-primary-300">
              Your workspace
            </p>

            <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome, {user.firstName}!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-100/80 sm:text-base">
              Let's create a better waiting experience for your customers. Your
              QueueLess journey starts here.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-primary-100">
              <ShieldCheck size={15} />
              Signed in
            </div>
          </div>
        </motion.section>

        {/* Onboarding steps */}

        <section className="mt-12">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Get started with QueueLess
          </h2>

          <p className="mt-2 text-sm text-muted">
            Three simple steps to launch your digital queue.
          </p>

          <div className="mt-6 mb-4 grid gap-5 md:grid-cols-3">
            {onboardingSteps.map((step, index) => (
              <motion.article
                key={step.title}
                initial={{
                  opacity: 0,
                  y: 12,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.08,
                }}
                className="rounded-2xl border border-border bg-white p-6 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                    <step.icon size={24} aria-hidden="true" />
                  </div>

                  <span className="text-xs font-medium text-muted">
                    STEP 0{index + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-semibold">{step.title}</h3>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </motion.article>
            ))}
          </div>

          <Button
            fullWidth
            size="lg"
            disabled={businessQuery.isPending || businessQuery.isError}
            onClick={() => navigate(APP_ROUTES.BUSINESS_SETUP)}
          >
            Set up your business
          </Button>

          {businessQuery.isPending && (
            <p className="mt-3 text-center text-xs text-gray-500">
              Checking your business information...
            </p>
          )}

          {businessQuery.isError && (
            <div className="mt-4 space-y-3 text-center">
              <p role="alert" className="text-sm text-red-600">
                Unable to check your business information.
              </p>

              <Button
                variant="outline"
                isLoading={businessQuery.isFetching}
                onClick={() => {
                  void businessQuery.refetch();
                }}
              >
                Try again
              </Button>
            </div>
          )}

          <p className="mt-3 text-xs text-muted">
            Business setup is coming in Phase 3.
          </p>
        </section>

        {/* Account information */}

        <section className="mt-12 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-semibold">Account information</h2>

          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">Full name</dt>

              <dd className="mt-1 break-words text-sm font-medium">
                {fullName}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted">Email address</dt>

              <dd className="mt-2">
                <p className="break-words text-sm font-medium">{user.email}</p>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted">Account type</dt>

              <dd className="mt-1 text-sm font-medium">{roleLabel}</dd>
            </div>

            <div>
              <dt className="text-xs text-muted">Email verification</dt>

              <dd
                className={`mt-1 text-sm font-medium ${
                  user.isEmailVerified ? "text-primary-700" : "text-amber-700"
                }`}
              >
                {user.isEmailVerified ? "Verified" : "Not verified"}
              </dd>
            </div>
          </dl>
        </section>
      </main>

      {/* Logout confirmation dialog */}

      <dialog
        ref={dialogRef}
        aria-labelledby="logout-title"
        onCancel={(event) => {
          event.preventDefault();

          closeLogoutDialog();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-border bg-white p-6 text-foreground shadow-card backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-danger">
            <LogOut size={24} />
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Close dialog"
            disabled={isLoggingOut}
            onClick={closeLogoutDialog}
          >
            <X size={20} />
          </Button>
        </div>

        <h2 id="logout-title" className="mt-5 text-xl font-bold">
          {logoutMode === "all" ? "Sign out of all devices?" : "Sign out?"}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {logoutMode === "all"
            ? "All your existing QueueLess sessions will be ended. You will need to sign in again on your devices."
            : "You will be signed out of QueueLess on this device."}
        </p>

        <div className="mt-7 flex gap-3">
          <Button
            variant="outline"
            fullWidth
            disabled={isLoggingOut}
            onClick={closeLogoutDialog}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            fullWidth
            isLoading={isLoggingOut}
            loadingText="Signing out..."
            onClick={() => {
              void handleLogout();
            }}
          >
            Sign out
          </Button>
        </div>
      </dialog>
    </div>
  );
}
