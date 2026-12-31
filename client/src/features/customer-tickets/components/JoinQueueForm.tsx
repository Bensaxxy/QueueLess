import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import axios from "axios";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import {
  joinQueueFormSchema,
  type JoinQueueFormValues,
} from "../schemas/join-queue.schema";

import { useJoinQueue } from "../hooks/useJoinQueue";

import {
  getPendingJoinRequest,
  clearPendingJoinRequest,
} from "../utils/ticket-storage";

import type { CustomerServiceOption } from "../types/customer-ticket.types";

interface JoinQueueFormProps {
  businessSlug: string;
  queueSlug: string;
  service: CustomerServiceOption;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}

const JoinQueueForm = ({
  businessSlug,
  queueSlug,
  service,
  onClose,
  onBusyChange,
}: JoinQueueFormProps) => {
  const navigate = useNavigate();

  const joinMutation = useJoinQueue();

  const [pendingRequest, setPendingRequest] = useState(() =>
    getPendingJoinRequest(businessSlug, queueSlug),
  );

  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<JoinQueueFormValues>({
    resolver: zodResolver(joinQueueFormSchema),

    defaultValues: {
      customerName: pendingRequest?.payload.customerName ?? "",

      customerEmail: pendingRequest?.payload.customerEmail ?? "",

      customerPhone: pendingRequest?.payload.customerPhone ?? "",
      emailNotifications: pendingRequest?.payload.emailNotifications ?? false,
    },
  });
  const emailAddress = watch("customerEmail");

  const onSubmit = async (values: JoinQueueFormValues) => {
    if (joinMutation.isPending) {
      return;
    }

    setError("");
    onBusyChange(true);

    try {
      const response = await joinMutation.mutateAsync({
        businessSlug,
        queueSlug,

        details: {
          customerName: values.customerName.trim(),

          customerEmail: values.customerEmail.trim().toLowerCase() || undefined,

          customerPhone: values.customerPhone.trim() || undefined,

          emailNotifications: values.emailNotifications,

          serviceId: service.id,
        },
      });

      toast.success(
        response.alreadyCreated
          ? "Your ticket has been recovered."
          : "You have successfully joined the queue.",
      );

      navigate(`/ticket/${response.ticket.id}`, { replace: true });
    } catch (requestError) {
      const responseData = axios.isAxiosError(requestError)
        ? requestError.response?.data
        : undefined;

      const errorCode = responseData?.code;

      // These explicit backend responses
      // indicate that no new ticket was created.

      const definitiveRejections = [
        "QUEUE_FULL",
        "QUEUE_NOT_OPEN",
        "SERVICE_UNAVAILABLE",
        "PUBLIC_QUEUE_NOT_FOUND",
      ];

      if (definitiveRejections.includes(errorCode)) {
        clearPendingJoinRequest(businessSlug, queueSlug);
      }

      setPendingRequest(getPendingJoinRequest(businessSlug, queueSlug));

      const message =
        responseData?.message ||
        (requestError instanceof Error
          ? requestError.message
          : "Unable to join the queue.");

      setError(message);
    } finally {
      onBusyChange(false);
    }
  };

  const isBusy = joinMutation.isPending;

  const hasPendingRequest = Boolean(pendingRequest);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 p-5 sm:p-6"
    >
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
        <p className="text-xs font-medium text-emerald-700">Selected service</p>

        <p className="mt-1 font-semibold text-gray-900">{service.name}</p>

        <div className="mt-2 flex items-center gap-2 text-sm text-emerald-700">
          <Clock3 className="size-4" />
          {service.estimatedDuration} minutes
        </div>
      </div>

      {hasPendingRequest && (
        <div
          role="status"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          You have an earlier joining request. Submit it again to recover your
          ticket without creating a duplicate.
        </div>
      )}

      <Input
        label="Full name"
        placeholder="Enter your full name"
        autoComplete="name"
        leftIcon={<UserRound className="size-4" />}
        error={errors.customerName?.message}
        readOnly={hasPendingRequest}
        disabled={isBusy}
        {...register("customerName")}
      />

      <Input
        label="Email address (optional)"
        type="email"
        placeholder="Enter your email address"
        autoComplete="email"
        leftIcon={<Mail className="size-4" />}
        error={errors.customerEmail?.message}
        readOnly={hasPendingRequest}
        disabled={isBusy}
        {...register("customerEmail")}
      />

      <Input
        label="Phone number (optional)"
        type="tel"
        placeholder="Enter your phone number"
        autoComplete="tel"
        leftIcon={<Phone className="size-4" />}
        error={errors.customerPhone?.message}
        readOnly={hasPendingRequest}
        disabled={isBusy}
        {...register("customerPhone")}
      />

      <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3 text-sm text-gray-700">
        <input
          type="checkbox"
          className="mt-0.5 size-4 accent-emerald-600"
          disabled={isBusy || hasPendingRequest || !emailAddress.trim()}
          {...register("emailNotifications")}
        />
        <span>Send me ticket updates by email. Email is optional and this is off by default.</span>
      </label>

      <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />

        <div>
          <p className="text-sm font-medium text-gray-900">
            No account required
          </p>

          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Your ticket will be saved in this browser. Keep your browser data to
            retain access to your ticket.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />

          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isBusy}
          onClick={onClose}
          className="w-full sm:flex-1"
        >
          Close
        </Button>

        <Button
          type="submit"
          size="lg"
          isLoading={isBusy}
          loadingText="Joining queue..."
          className="w-full sm:flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          {hasPendingRequest ? "Retry joining" : "Join queue"}

          <ArrowRight className="size-4" />
        </Button>
      </div>
    </form>
  );
};

export default JoinQueueForm;
