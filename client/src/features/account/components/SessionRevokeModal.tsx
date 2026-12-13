
import { useState } from "react";

import {
  LogOut,
  ShieldAlert,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Modal from "../../../components/ui/Modal";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  useRevokeAccountSession,
  useRevokeOtherSessions,
} from "../hooks/useAccountSessionMutations";

import type {
  SessionRevokeTarget,
} from "../types/account-session.types";

interface SessionRevokeModalProps {
  target: SessionRevokeTarget;

  onClose: () => void;

  onSessionExpired: () => void;

  onRefresh: () => void;
}

const SessionRevokeModal = ({
  target,
  onClose,
  onSessionExpired,
  onRefresh,
}: SessionRevokeModalProps) => {
  const [error, setError] =
    useState<string | null>(null);

  const revokeSession =
    useRevokeAccountSession();

  const revokeOthers =
    useRevokeOtherSessions();

  const isBulk =
    target.type === "all";

  const isBusy =
    revokeSession.isPending ||
    revokeOthers.isPending;

  const handleConfirm = async () => {
    if (isBusy) {
      return;
    }

    setError(null);

    try {
      if (target.type === "all") {
        const result =
          await revokeOthers.mutateAsync();

        toast.success(
          result.revokedCount === 0
            ? "No other active sessions."
            : "All other sessions have been signed out."
        );
      } else {
        await revokeSession.mutateAsync(
          target.session.id
        );

        toast.success(
          "Session signed out successfully."
        );
      }

      onClose();
    } catch (requestError) {
      const apiError =
        getApiError(requestError);

      if (
        apiError.statusCode === 401 ||
        apiError.statusCode === 403
      ) {
        onSessionExpired();

        return;
      }

      if (
        apiError.code ===
        "SESSION_NOT_FOUND"
      ) {
        toast.info(
          "This session is no longer active."
        );

        onRefresh();

        onClose();

        return;
      }

      setError(apiError.message);
    }
  };

  return (
    <Modal
      open
      title={
        isBulk
          ? "Sign out all other sessions?"
          : "Sign out this session?"
      }
      description={
        isBulk
          ? "Your current session will remain signed in."
          : "This session will no longer have access to your account."
      }
      isBusy={isBusy}
      onClose={onClose}
      className="max-w-md"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert
            size={23}
            className="shrink-0 text-amber-600"
          />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              {isBulk
                ? "Sign out other sessions"
                : target.session.device.name}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              {isBulk
                ? "All other signed-in sessions will need to authenticate again before accessing your account."
                : "This session will be revoked and will need to sign in again."}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            disabled={isBusy}
            isLoading={isBusy}
            loadingText="Signing out..."
            onClick={() => {
              void handleConfirm();
            }}
          >
            <LogOut size={16} />

            {isBulk
              ? "Sign out others"
              : "Sign out session"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SessionRevokeModal;
