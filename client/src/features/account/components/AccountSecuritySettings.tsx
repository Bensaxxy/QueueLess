import { useState } from "react";

import {
  ShieldCheck,
  KeyRound,
  MonitorSmartphone,
  MailCheck,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

import SettingsSection from "../../settings/components/SettingsSection";

import { useAuthStore } from "../../auth/stores/auth.store";

import ChangePasswordModal from "./ChangePasswordModal";

import ActiveSessionsModal from "./ActiveSessionsModal";

interface SecurityItemProps {
  icon: LucideIcon;

  title: string;

  description: string;

  status?: string;

  actionLabel?: string;

  available?: boolean;

  onClick?: () => void;
}

const SecurityItem = ({
  icon: Icon,
  title,
  description,
  status,
  actionLabel = "Manage",
  available = false,
  onClick,
}: SecurityItemProps) => {
  return (
    <div className="flex flex-wrap items-center gap-4 py-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>

        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      </div>

      {status ? (
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          {status}
        </span>
      ) : (
        <button
          type="button"
          disabled={!available}
          onClick={onClick}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
        >
          {available ? actionLabel : "Unavailable"}

          {available && <ChevronRight size={16} />}
        </button>
      )}
    </div>
  );
};

const AccountSecuritySettings = () => {
  const user = useAuthStore((state) => state.user);

  const [activeModal, setActiveModal] = useState<
    "password" | "sessions" | null
  >(null);

  const canManageSecurity = Boolean(user?.isActive && user.isEmailVerified);

  return (
    <>
      <SettingsSection
        title="Account security"
        description="Manage your sign-in credentials and protect your QueueLess account."
        icon={ShieldCheck}
      >
        <div className="divide-y divide-gray-100">
          <SecurityItem
            icon={MailCheck}
            title="Email verification"
            description={
              user?.isEmailVerified
                ? "Your email address has been verified."
                : "Your email address requires verification."
            }
            status={user?.isEmailVerified ? "Verified" : undefined}
          />

          <SecurityItem
            icon={KeyRound}
            title="Password"
            description="Update your password to keep your account secure."
            actionLabel="Change password"
            available={canManageSecurity}
            onClick={() => setActiveModal("password")}
          />

          <SecurityItem
            icon={MonitorSmartphone}
            title="Active sessions"
            description="Review and manage sessions currently signed in to your account."
            actionLabel="Manage sessions"
            available={canManageSecurity}
            onClick={() => setActiveModal("sessions")}
          />
        </div>
      </SettingsSection>

      {canManageSecurity && activeModal === "password" && (
        <ChangePasswordModal onClose={() => setActiveModal(null)} />
      )}

      {canManageSecurity && activeModal === "sessions" && (
        <ActiveSessionsModal onClose={() => setActiveModal(null)} />
      )}
    </>
  );
};

export default AccountSecuritySettings;
