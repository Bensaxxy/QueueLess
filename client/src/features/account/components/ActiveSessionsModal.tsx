
import { useState } from "react";

import {
  RefreshCw,
  MonitorSmartphone,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  LogOut,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import Modal from "../../../components/ui/Modal";

import {
  getApiError,
} from "../../../lib/api-error";

import { cn } from "../../../lib/utils";

import {
  useAccountSessions,
} from "../hooks/useAccountSessions";

import type {
  SessionRevokeTarget,
} from "../types/account-session.types";

import SessionCard from "./SessionCard";

import SessionSkeleton from "./SessionSkeleton";

import SessionRevokeModal from "./SessionRevokeModal";

interface ActiveSessionsModalProps {
  onClose: () => void;
}

const ActiveSessionsModal = ({
  onClose,
}: ActiveSessionsModalProps) => {
  const sessionsQuery =
    useAccountSessions();

  const [revokeTarget, setRevokeTarget] =
    useState<SessionRevokeTarget | null>(
      null
    );

  const sessions =
    sessionsQuery.data?.sessions ?? [];

  const currentSession =
    sessions.find(
      (session) => session.isCurrent
    );

  const otherSessions =
    sessions.filter(
      (session) => !session.isCurrent
    );

  const summary =
    sessionsQuery.data?.summary;

  const handleRefresh = () => {
    void sessionsQuery.refetch();
  };

  const handleSessionExpired = () => {
    setRevokeTarget(null);

    // The regular API client handles
    // authentication expiration.
    void sessionsQuery.refetch();
  };

  return (
    <>
      <Modal
        open={!revokeTarget}
        title="Active sessions"
        description="Review and manage sessions currently signed in to your QueueLess account."
        onClose={onClose}
        className="max-w-2xl"
      >
        <div className="space-y-6 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">
                Session overview
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Review your authenticated
                sessions.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={
                sessionsQuery.isFetching
              }
              onClick={handleRefresh}
            >
              <RefreshCw
                size={15}
                className={cn(
                  sessionsQuery.isFetching &&
                    "animate-spin motion-reduce:animate-none"
                )}
              />

              Refresh
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
              <MonitorSmartphone
                size={21}
                className="mb-3 text-emerald-600"
              />

              <p className="text-xs font-medium text-emerald-800">
                Active sessions
              </p>

              <p className="mt-1 text-2xl font-bold text-emerald-900">
                {summary?.total ?? "—"}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <ShieldCheck
                size={21}
                className="mb-3 text-gray-500"
              />

              <p className="text-xs font-medium text-gray-600">
                Other sessions
              </p>

              <p className="mt-1 text-2xl font-bold text-gray-900">
                {
                  summary?.otherSessions ??
                  "—"
                }
              </p>
            </div>
          </div>

          {sessionsQuery.isPending && (
            <SessionSkeleton />
          )}

          {sessionsQuery.isError && (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-center"
            >
              <AlertCircle
                size={28}
                className="text-red-600"
              />

              <h3 className="text-sm font-semibold text-red-800">
                Unable to refresh sessions
              </h3>

              <p className="text-xs text-red-700">
                {
                  getApiError(
                    sessionsQuery.error
                  ).message
                }
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={
                  sessionsQuery.isFetching
                }
              >
                Try again
              </Button>
            </div>
          )}

          {sessionsQuery.data && (
            <>
              {currentSession && (
                <section className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Current session
                  </h3>

                  <SessionCard
                    session={
                      currentSession
                    }
                    onRevoke={() => {}}
                  />
                </section>
              )}

              {!currentSession && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                  Your current session could
                  not be identified. Refresh
                  the list before managing
                  other sessions.
                </div>
              )}

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Other sessions
                  </h3>

                  <span className="text-xs text-gray-500">
                    {otherSessions.length}{" "}
                    {otherSessions.length === 1
                      ? "session"
                      : "sessions"}
                  </span>
                </div>

                {otherSessions.length > 0 ? (
                  otherSessions.map(
                    (session) => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        disabled={
                          !currentSession ||
                          sessionsQuery.isError
                        }
                        onRevoke={(
                          selectedSession
                        ) =>
                          setRevokeTarget({
                            type: "single",

                            session:
                              selectedSession,
                          })
                        }
                      />
                    )
                  )
                ) : (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-200 px-5 py-8 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <ShieldCheck
                        size={28}
                      />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-gray-800">
                      No other active sessions
                    </h3>

                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-gray-500">
                      There are no other
                      authenticated sessions
                      in the current list.
                    </p>
                  </div>
                )}
              </section>

              <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                <ShieldAlert
                  size={21}
                  className="shrink-0 text-amber-600"
                />

                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Don't recognize a session?
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-800">
                    Sign out unfamiliar
                    sessions and consider
                    changing your account
                    password.
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-gray-400">
                Device information is
                estimated from browser
                information. Multiple
                sessions may belong to the
                same physical device.
              </p>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>

            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50"
              disabled={
                !currentSession ||
                sessionsQuery.isError ||
                otherSessions.length === 0
              }
              onClick={() =>
                setRevokeTarget({
                  type: "all",
                })
              }
            >
              <LogOut size={16} />

              Sign out all others
            </Button>
          </div>
        </div>
      </Modal>

      {revokeTarget && (
        <SessionRevokeModal
          target={revokeTarget}
          onClose={() =>
            setRevokeTarget(null)
          }
          onSessionExpired={
            handleSessionExpired
          }
          onRefresh={handleRefresh}
        />
      )}
    </>
  );
};

export default ActiveSessionsModal;
