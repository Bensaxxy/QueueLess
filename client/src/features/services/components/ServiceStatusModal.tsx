
import { useState } from "react";

import {
  CircleCheck,
  CirclePause,
} from "lucide-react";

import { toast } from "sonner";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  useUpdateServiceStatus,
} from "../hooks/useServiceMutations";

import type {
  Service,
} from "../types/service.types";

interface ServiceStatusModalProps {
  service: Service;
  onClose: () => void;
}

const ServiceStatusModal = ({
  service,
  onClose,
}: ServiceStatusModalProps) => {
  const [error, setError] =
    useState<string | null>(null);

  const mutation =
    useUpdateServiceStatus();

  const isDeactivating = service.isActive;

  const handleConfirm = async () => {
    setError(null);

    try {
      await mutation.mutateAsync({
        serviceId: service.id,
        isActive: !service.isActive,
      });

      toast.success(
        isDeactivating
          ? "Service deactivated successfully."
          : "Service activated successfully."
      );

      onClose();
    } catch (requestError) {
      setError(
        getApiError(requestError).message
      );
    }
  };

  return (
    <Modal
      open
      title={
        isDeactivating
          ? "Deactivate service?"
          : "Activate service?"
      }
      onClose={onClose}
      isBusy={mutation.isPending}
      className="max-w-md"
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
            isDeactivating
              ? "bg-amber-50 text-amber-600"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {isDeactivating ? (
            <CirclePause size={28} />
          ) : (
            <CircleCheck size={28} />
          )}
        </div>

        <p className="break-words text-sm leading-relaxed text-gray-600">
          {isDeactivating ? (
            <>
              New customers will no longer be able
              to select{" "}
              <strong className="text-gray-900">
                {service.name}
              </strong>
              . Existing tickets will remain
              unaffected.
            </>
          ) : (
            <>
              <strong className="text-gray-900">
                {service.name}
              </strong>{" "}
              will become available for customers
              to select when joining your queues.
            </>
          )}
        </p>

        {isDeactivating && (
          <div className="rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-500">
            You can reactivate this service
            at any time.
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </div>

      <footer className="flex flex-wrap justify-end gap-3 border-t border-gray-100 p-5 sm:p-6">
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          type="button"
          variant={
            isDeactivating
              ? "danger"
              : "primary"
          }
          isLoading={mutation.isPending}
          loadingText={
            isDeactivating
              ? "Deactivating..."
              : "Activating..."
          }
          onClick={() => {
            void handleConfirm();
          }}
        >
          {isDeactivating
            ? "Deactivate service"
            : "Activate service"}
        </Button>
      </footer>
    </Modal>
  );
};

export default ServiceStatusModal;
