
import {
  Laptop,
  Smartphone,
  Tablet,
  MonitorSmartphone,
  ShieldCheck,
  Clock3,
  CalendarDays,
  LogOut,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import { cn } from "../../../lib/utils";

import {
  DEVICE_TYPE_LABELS,
} from "../constants/account-session.constants";

import {
  formatSessionDate,
  formatSessionActivity,
} from "../utils/session-date";

import type {
  AccountSession,
  DeviceType,
} from "../types/account-session.types";

interface SessionCardProps {
  session: AccountSession;

  disabled?: boolean;

  onRevoke: (
    session: AccountSession
  ) => void;
}

const DEVICE_ICONS = {
  desktop: Laptop,

  mobile: Smartphone,

  tablet: Tablet,

  unknown: MonitorSmartphone,
} satisfies Record<
  DeviceType,
  typeof Laptop
>;

const SessionCard = ({
  session,
  disabled = false,
  onRevoke,
}: SessionCardProps) => {
  const DeviceIcon =
    DEVICE_ICONS[
      session.device.deviceType
    ];

  return (
    <article
      className={cn(
        "rounded-xl border p-4 transition-colors",

        session.isCurrent
          ? "border-emerald-200 bg-emerald-50/40"
          : "border-gray-200 bg-white"
      )}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",

            session.isCurrent
              ? "bg-emerald-100 text-emerald-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          <DeviceIcon size={24} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-sm font-semibold text-gray-900">
              {session.device.name}
            </h3>

            {session.isCurrent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                <ShieldCheck size={12} />

                Current session
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-gray-500">
            {
              DEVICE_TYPE_LABELS[
                session.device.deviceType
              ]
            }

            {session.device.browserVersion &&
              ` · Version ${session.device.browserVersion}`}
          </p>

          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock3
                size={14}
                className="shrink-0"
              />

              {session.isCurrent
                ? "Your current session"
                : formatSessionActivity(
                    session.lastActiveAt
                  )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CalendarDays
                size={14}
                className="shrink-0"
              />

              Signed in{" "}
              {formatSessionDate(
                session.createdAt
              )}
            </div>
          </div>
        </div>

        {!session.isCurrent && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() =>
              onRevoke(session)
            }
          >
            <LogOut size={15} />

            Sign out
          </Button>
        )}
      </div>
    </article>
  );
};

export default SessionCard;
