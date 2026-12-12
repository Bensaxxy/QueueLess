
import {
  useEffect,
  useState,
} from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Clock3,
  Layers3,
} from "lucide-react";

import { toast } from "sonner";

import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

import { cn } from "../../../lib/utils";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  SERVICE_CONFIG,
  SERVICE_DURATION_PRESETS,
  formatServiceDuration,
} from "../constants/service.constants";

import {
  serviceSchema,
  type ServiceFormValues,
} from "../schemas/service.schema";

import {
  useCreateService,
  useUpdateService,
} from "../hooks/useServiceMutations";

import type {
  Service,
} from "../types/service.types";

interface ServiceFormModalProps {
  open: boolean;
  service?: Service | null;
  onClose: () => void;
}

const getDefaultValues = (
  service?: Service | null
): ServiceFormValues => ({
  name: service?.name ?? "",
  description: service?.description ?? "",
  estimatedDuration:
    service?.estimatedDuration ?? 30,
  isActive: service?.isActive ?? true,
});

const ServiceFormModal = ({
  open,
  service,
  onClose,
}: ServiceFormModalProps) => {
  const isEditing = Boolean(service);

  const [formError, setFormError] =
    useState<string | null>(null);

  const createMutation =
    useCreateService();

  const updateMutation =
    useUpdateService();

  const isLoading =
    createMutation.isPending ||
    updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),

    defaultValues: getDefaultValues(service),

    mode: "onTouched",
  });

  const description = watch("description");

  const duration = watch("estimatedDuration");

  const isActive = watch("isActive");

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(service));
      setFormError(null);
    }
  }, [open, service, reset]);

  const handleFormSubmit = async (
    values: ServiceFormValues
  ) => {
    setFormError(null);

    const payload = {
      name: values.name,
      description:
        values.description || null,
      estimatedDuration:
        values.estimatedDuration,
    };

    try {
      if (service) {
        await updateMutation.mutateAsync({
          serviceId: service.id,
          payload,
        });

        toast.success(
          "Service updated successfully."
        );
      } else {
        await createMutation.mutateAsync({
          ...payload,
          isActive: values.isActive,
        });

        toast.success(
          "Service created successfully."
        );
      }

      onClose();
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.statusCode === 409) {
        setError("name", {
          type: "server",
          message: apiError.message,
        });

        return;
      }

      setFormError(apiError.message);
    }
  };

  return (
    <Modal
      open={open}
      title={
        isEditing
          ? "Edit service"
          : "Add a service"
      }
      description={
        isEditing
          ? "Update your service information and estimated duration."
          : "Configure a service your customers can select."
      }
      onClose={onClose}
      isBusy={isLoading}
    >
      <form
        noValidate
        onSubmit={handleSubmit(handleFormSubmit)}
      >
        <fieldset
          disabled={isLoading}
          className="min-w-0 space-y-5 p-5 sm:p-6"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <Input
            label="Service name *"
            placeholder="e.g. Standard Haircut"
            leftIcon={<Layers3 size={18} />}
            error={errors.name?.message}
            maxLength={
              SERVICE_CONFIG.MAX_NAME_LENGTH
            }
            {...register("name")}
          />

          <div className="space-y-2">
            <label
              htmlFor="service-description"
              className="block text-sm font-medium text-gray-700"
            >
              Description

              <span className="ml-2 text-xs font-normal text-gray-400">
                Optional
              </span>
            </label>

            <textarea
              id="service-description"
              rows={3}
              maxLength={
                SERVICE_CONFIG.MAX_DESCRIPTION_LENGTH
              }
              placeholder="Briefly describe this service..."
              aria-invalid={Boolean(
                errors.description
              )}
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              {...register("description")}
            />

            <div className="flex justify-between gap-3">
              <p className="text-xs text-red-600">
                {errors.description?.message}
              </p>

              <span className="ml-auto text-xs text-gray-400">
                {description.length}/
                {SERVICE_CONFIG.MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Input
              label="Estimated duration *"
              type="number"
              min={SERVICE_CONFIG.MIN_DURATION}
              max={SERVICE_CONFIG.MAX_DURATION}
              step={1}
              placeholder="30"
              leftIcon={<Clock3 size={18} />}
              rightIcon={
                <span className="text-xs text-gray-400">
                  Minutes
                </span>
              }
              error={
                errors.estimatedDuration?.message
              }
              {...register(
                "estimatedDuration",
                {
                  valueAsNumber: true,
                }
              )}
            />

            <p className="text-xs leading-relaxed text-gray-500">
              This duration helps QueueLess estimate
              customer waiting times.
            </p>

            <div className="flex flex-wrap gap-2">
              {SERVICE_DURATION_PRESETS.map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={
                      duration === preset
                    }
                    onClick={() =>
                      setValue(
                        "estimatedDuration",
                        preset,
                        {
                          shouldValidate: true,
                          shouldDirty: true,
                        }
                      )
                    }
                    className={cn(
                      "rounded-lg border px-3 py-2 text-xs font-medium transition",
                      duration === preset
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-700"
                    )}
                  >
                    {formatServiceDuration(preset)}
                  </button>
                )
              )}
            </div>
          </div>

          {!isEditing && (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="min-w-0">
                <p
                  id="service-availability-label"
                  className="text-sm font-semibold text-gray-900"
                >
                  Service availability
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  Make this service available
                  to customers.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-labelledby="service-availability-label"
                onClick={() =>
                  setValue(
                    "isActive",
                    !isActive,
                    {
                      shouldDirty: true,
                    }
                  )
                }
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                  isActive
                    ? "bg-emerald-600"
                    : "bg-gray-300"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                    isActive
                      ? "left-1 translate-x-5"
                      : "left-1 translate-x-0"
                  )}
                />
              </button>
            </div>
          )}
        </fieldset>

        <footer className="flex flex-wrap justify-end gap-3 border-t border-gray-100 p-5 sm:p-6">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={isLoading}
            loadingText={
              isEditing
                ? "Saving changes..."
                : "Creating service..."
            }
          >
            {isEditing
              ? "Save changes"
              : "Create service"}
          </Button>
        </footer>
      </form>
    </Modal>
  );
};

export default ServiceFormModal;
