import { Mail, ShieldCheck, CalendarDays } from "lucide-react";

import AccountAvatarEditor from "./AccountAvatarEditor";

import type { AccountProfile } from "../types/account.types";

interface AccountProfileCardProps {
  user: AccountProfile;
}

const formatDate = (value?: string | null): string => {
  if (!value) {
    return "Unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(date);
};

const AccountProfileCard = ({ user }: AccountProfileCardProps) => {
  const roleLabel =
    user.role === "BUSINESS_OWNER"
      ? "Business owner"
      : user.role === "ADMIN"
        ? "Administrator"
        : "Account member";

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <AccountAvatarEditor user={user} />

        <div className="min-w-0 flex-1 text-center sm:pt-3 sm:text-left">
          <h2 className="break-words text-xl font-bold tracking-tight text-gray-900">
            {user.firstName} {user.lastName}
          </h2>

          <p className="mt-1.5 text-sm text-gray-500">{roleLabel}</p>

          {user.isEmailVerified && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <ShieldCheck size={14} />
              Verified account
            </span>
          )}

          <p className="mt-4 max-w-md text-xs leading-relaxed text-gray-500">
            Personalize your account with a profile picture. Your photo will
            appear throughout your QueueLess workspace.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-3 border-t border-gray-100 pt-5 sm:justify-start">
        <div className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
          <Mail size={16} className="shrink-0" />

          <span className="break-all">{user.email}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarDays size={16} />
          Member since {formatDate(user.createdAt)}
        </div>
      </div>
    </section>
  );
};

export default AccountProfileCard;
