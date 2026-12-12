
import {
  ShieldCheck,
  KeyRound,
  MonitorSmartphone,
  MailCheck,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

import SettingsSection from "../../settings/components/SettingsSection";

interface SecurityItemProps {
  icon: LucideIcon;

  title: string;

  description: string;

  status?: string;

  available?: boolean;

  onClick?: () => void;
}

const SecurityItem = ({
  icon: Icon,
  title,
  description,
  status,
  available = false,
  onClick,
}: SecurityItemProps) => {
  return (
    <div className="flex flex-wrap items-center gap-4 py-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-gray-800">
          {title}
        </h3>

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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {available
            ? "Manage"
            : "Coming soon"}

          {available && (
            <ChevronRight size={16} />
          )}
        </button>
      )}
    </div>
  );
};

const AccountSecuritySettings = () => {
  return (
    <SettingsSection
      title="Account security"
      description="Manage your sign-in credentials and protect your QueueLess account."
      icon={ShieldCheck}
    >
      <div className="divide-y divide-gray-100">
        <SecurityItem
          icon={MailCheck}
          title="Email verification"
          description="Your email address has been verified."
          status="Verified"
        />

        <SecurityItem
          icon={KeyRound}
          title="Password"
          description="Update your password to keep your account secure."
        />

        <SecurityItem
          icon={MonitorSmartphone}
          title="Active sessions"
          description="Review and manage devices currently signed in to your account."
        />
      </div>
    </SettingsSection>
  );
};

export default AccountSecuritySettings;
