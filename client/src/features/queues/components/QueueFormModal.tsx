import { useEffect, useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Clock3,
  Search,
  Info,
  Hash,
  Users,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import Modal from "../../../components/ui/Modal";

import { cn } from "../../../lib/utils";

import { getApiError } from "../../../lib/api-error";

import { useServices } from "../../services/hooks/useServices";

import { DEFAULT_SERVICE_PARAMS } from "../../services/constants/service.constants";

import { formatServiceDuration } from "../../services/constants/service.constants";

import { useCreateQueue, useUpdateQueue } from "../hooks/useQueueMutations";

import { queueSchema, type QueueFormValues } from "../schemas/queue.schema";

import {
  QUEUE_CONFIG,
  CAPACITY_PRESETS,
  formatTicketCode,
} from "../constants/queue.constants";

import type {
  Queue,
  CreateQueuePayload,
  UpdateQueuePayload,
} from "../types/queue.types";

interface QueueFormModalProps {
  open: boolean;
  queue?: Queue | null;
  onClose: () => void;
}

const getDefaultValues = (queue?: Queue | null): QueueFormValues => ({
  name: queue?.name ?? "",

  description: queue?.description ?? "",

  serviceIds: queue?.serviceIds ?? [],

  ticketPrefix: queue?.ticketPrefix ?? QUEUE_CONFIG.DEFAULT_TICKET_PREFIX,

  unlimitedCapacity: queue ? queue.maxCapacity === null : false,

  maxCapacity: queue?.maxCapacity ?? QUEUE_CONFIG.DEFAULT_CAPACITY,
});

export default function QueueFormModal({
  open,
  queue,
  onClose,
}: QueueFormModalProps) {
  const isEditing = Boolean(queue);

  const [serviceSearch, setServiceSearch] = useState("");

  const [servicePage, setServicePage] = useState(1);

  const [formError, setFormError] = useState("");

  const servicesQuery = useServices({
    ...DEFAULT_SERVICE_PARAMS,
    page: servicePage,
    limit: 100,
    status: "active",
    search: serviceSearch.trim(),
    sortBy: "name",
    sortOrder: "asc",
  });

  const createMutation = useCreateQueue();

  const updateMutation = useUpdateQueue();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    reset,
    formState: { errors, dirtyFields, isSubmitting, isDirty },
  } = useForm<QueueFormValues>({
    resolver: zodResolver(queueSchema),

    defaultValues: getDefaultValues(queue),
  });

  const selectedServices =
    useWatch({
      control,
      name: "serviceIds",
    }) ?? [];

  const ticketPrefix =
    useWatch({
      control,
      name: "ticketPrefix",
    }) ?? "";

  const unlimitedCapacity = useWatch({
    control,
    name: "unlimitedCapacity",
  });

  const maxCapacity = useWatch({
    control,
    name: "maxCapacity",
  });

  const description =
    useWatch({
      control,
      name: "description",
    }) ?? "";

  const isSaving =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  const availableServices = servicesQuery.data?.services ?? [];

  const unavailableAssignments =
    queue?.services.filter((service) => !service.isActive) ?? [];

  const selectedUnavailable = unavailableAssignments.filter((service) =>
    selectedServices.includes(service.id),
  );

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(queue));
    }
  }, [open, queue, reset]);

  const toggleService = (serviceId: string) => {
    const next = selectedServices.includes(serviceId)
      ? selectedServices.filter((id) => id !== serviceId)
      : [...selectedServices, serviceId];

    if (next.length > QUEUE_CONFIG.MAX_ASSIGNED_SERVICES) {
      return;
    }

    setValue("serviceIds", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleSave = async (values: QueueFormValues) => {
    setFormError("");

    const capacity = values.unlimitedCapacity ? null : values.maxCapacity;

    if (queue && capacity !== null && capacity < queue.activeTicketCount) {
      setError("maxCapacity", {
        message:
          "Capacity cannot be lower than the current active ticket count.",
      });

      return;
    }

    if (
      (!isEditing || dirtyFields.serviceIds) &&
      selectedUnavailable.length > 0
    ) {
      setError("serviceIds", {
        message:
          "Remove inactive services before updating service assignments.",
      });

      return;
    }

    const payload: CreateQueuePayload = {
      name: values.name.trim().replace(/\s+/g, " "),

      description: values.description.trim() || null,

      serviceIds: values.serviceIds,

      ticketPrefix: values.ticketPrefix,

      maxCapacity: capacity,
    };

    try {
      if (queue) {
        const changes: UpdateQueuePayload = {};

        if (dirtyFields.name) {
          changes.name = payload.name;
        }

        if (dirtyFields.description) {
          changes.description = payload.description;
        }

        if (dirtyFields.serviceIds) {
          changes.serviceIds = payload.serviceIds;
        }

        if (dirtyFields.ticketPrefix) {
          changes.ticketPrefix = payload.ticketPrefix;
        }

        if (dirtyFields.maxCapacity || dirtyFields.unlimitedCapacity) {
          changes.maxCapacity = payload.maxCapacity;
        }

        if (Object.keys(changes).length === 0) {
          onClose();
          return;
        }

        await updateMutation.mutateAsync({
          queueId: queue.id,
          payload: changes,
        });

        toast.success("Queue updated successfully.");
      } else {
        await createMutation.mutateAsync(payload);

        toast.success("Queue created successfully.");
      }

      onClose();
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.code === "QUEUE_PREFIX_LOCKED") {
        setError("ticketPrefix", {
          message: apiError.message,
        });

        return;
      }

      if (apiError.code === "QUEUE_CAPACITY_TOO_LOW") {
        setError("maxCapacity", {
          message: apiError.message,
        });

        return;
      }

      if (apiError.code === "INVALID_QUEUE_SERVICES") {
        setError("serviceIds", {
          message: apiError.message,
        });

        void servicesQuery.refetch();

        return;
      }

      setFormError(apiError.message);
    }
  };

  const prefixRegistration = register("ticketPrefix");

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit queue" : "Create queue"}
      description={
        isEditing
          ? "Update your queue configuration."
          : "Configure a new digital queue for your business."
      }
      onClose={onClose}
      isBusy={isSaving}
      className="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit(handleSave)}
        noValidate
        className="space-y-6 p-5 sm:p-6"
      >
        <fieldset disabled={isSaving} className="space-y-6">
          <Input
            label="Queue name"
            placeholder="e.g. Main Haircut Queue"
            maxLength={QUEUE_CONFIG.MAX_NAME_LENGTH}
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="space-y-2">
            <label
              htmlFor="queue-description"
              className="text-sm font-medium text-gray-700"
            >
              Description{" "}
              <span className="font-normal text-gray-400">(optional)</span>
            </label>

            <textarea
              id="queue-description"
              rows={3}
              maxLength={QUEUE_CONFIG.MAX_DESCRIPTION_LENGTH}
              placeholder="Describe the purpose of this queue..."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
              {...register("description")}
            />

            <div className="flex justify-between gap-2">
              <p className="text-xs text-red-600">
                {errors.description?.message}
              </p>

              <p className="text-xs text-gray-400">{description.length}/500</p>
            </div>
          </div>

          <section className="space-y-3 border-t border-gray-100 pt-5">
            <div>
              <h3 className="font-semibold text-gray-900">Assigned services</h3>

              <p className="mt-1 text-sm text-gray-500">
                Select the services customers can request when joining.
              </p>
            </div>

            <Input
              value={serviceSearch}
              onChange={(event) => {
                setServiceSearch(event.target.value);

                setServicePage(1);
              }}
              maxLength={100}
              placeholder="Search services..."
              leftIcon={<Search className="size-4" />}
            />

            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {servicesQuery.isPending && (
                <p className="py-6 text-center text-sm text-gray-500">
                  Loading services...
                </p>
              )}

              {servicesQuery.isError && (
                <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                  <p className="text-sm text-red-700">
                    Unable to load services.
                  </p>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => void servicesQuery.refetch()}
                  >
                    <RefreshCw className="size-4" />
                    Retry
                  </Button>
                </div>
              )}

              {servicesQuery.isSuccess && availableServices.length === 0 && (
                <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
                  No matching active services. Create or activate services from
                  the Services page.
                </p>
              )}

              {availableServices.map((service) => {
                const selected = selectedServices.includes(service.id);

                return (
                  <label
                    key={service.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition",

                      selected
                        ? "border-emerald-500 bg-emerald-50/60"
                        : "border-gray-200 hover:bg-gray-50",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleService(service.id)}
                      className="size-4 shrink-0 accent-emerald-600"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-medium text-gray-900">
                        {service.name}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock3 className="size-3.5" />

                        {formatServiceDuration(service.estimatedDuration)}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            {servicesQuery.data &&
              servicesQuery.data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={servicePage <= 1 || servicesQuery.isFetching}
                    onClick={() => setServicePage((page) => page - 1)}
                  >
                    Previous
                  </Button>

                  <span className="text-xs text-gray-500">
                    Page {servicePage} of{" "}
                    {servicesQuery.data.pagination.totalPages}
                  </span>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={
                      !servicesQuery.data.pagination.hasNextPage ||
                      servicesQuery.isFetching
                    }
                    onClick={() => setServicePage((page) => page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}

            {selectedUnavailable.length > 0 && (
              <div className="space-y-2 rounded-xl bg-amber-50 p-3">
                <p className="text-xs font-medium text-amber-800">
                  Inactive assigned services
                </p>

                {selectedUnavailable.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="break-words text-sm text-amber-800">
                      {service.name}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleService(service.id)}
                      className="shrink-0 text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs font-medium text-emerald-600">
              {selectedServices.length} services selected
            </p>

            {errors.serviceIds && (
              <p className="text-xs text-red-600">
                {errors.serviceIds.message}
              </p>
            )}
          </section>

          <section className="space-y-3 border-t border-gray-100 pt-5">
            <div>
              <h3 className="font-semibold text-gray-900">
                Ticket configuration
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Customize how customer tickets are identified.
              </p>
            </div>

            <Input
              label="Ticket prefix"
              placeholder="A"
              maxLength={5}
              autoCapitalize="characters"
              leftIcon={<Hash className="size-4" />}
              error={errors.ticketPrefix?.message}
              {...prefixRegistration}
              onChange={(event) => {
                event.target.value = event.target.value
                  .toUpperCase()
                  .replace(/[^A-Z]/g, "");

                void prefixRegistration.onChange(event);
              }}
            />

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500">
                Example ticket codes
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {[1, 2, 3].map((number) => (
                  <span
                    key={number}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm font-semibold text-emerald-700"
                  >
                    {formatTicketCode(ticketPrefix || "A", number)}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs text-gray-500">
              Ticket prefixes cannot be changed after the first ticket has been
              issued.
            </p>
          </section>

          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <h3 className="font-semibold text-gray-900">Queue capacity</h3>

              <p className="mt-1 text-sm text-gray-500">
                Control how many active customers the queue can hold.
              </p>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Unlimited capacity
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Do not enforce a configured maximum queue size.
                </p>
              </div>

              <input
                type="checkbox"
                role="switch"
                className="size-5 shrink-0 accent-emerald-600"
                {...register("unlimitedCapacity")}
              />
            </label>

            {!unlimitedCapacity && (
              <>
                <Input
                  label="Maximum active customers"
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  leftIcon={<Users className="size-4" />}
                  error={errors.maxCapacity?.message}
                  {...register("maxCapacity", {
                    valueAsNumber: true,
                  })}
                />

                <div className="flex flex-wrap gap-2">
                  {CAPACITY_PRESETS.map((capacity) => (
                    <button
                      key={capacity}
                      type="button"
                      onClick={() =>
                        setValue("maxCapacity", capacity, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        "rounded-lg border px-3 py-2 text-sm transition",

                        maxCapacity === capacity
                          ? "border-emerald-500 bg-emerald-50 font-medium text-emerald-700"
                          : "border-gray-200 text-gray-600 hover:bg-gray-50",
                      )}
                    >
                      {capacity}
                    </button>
                  ))}
                </div>
              </>
            )}

            {queue && queue.activeTicketCount > 0 && (
              <p className="text-xs text-gray-500">
                This queue currently has {queue.activeTicketCount} active
                tickets.
              </p>
            )}
          </section>

          {!isEditing && (
            <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
              <Info className="mt-0.5 size-5 shrink-0" />

              <p>
                Your queue will be created in the closed state. Open it when you
                are ready to accept customers.
              </p>
            </div>
          )}
        </fieldset>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="size-5 shrink-0" />

            {formError}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={isSaving}
            disabled={isSaving || (isEditing && !isDirty)}
            loadingText={isEditing ? "Saving..." : "Creating..."}
          >
            {isEditing ? "Save changes" : "Create queue"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
