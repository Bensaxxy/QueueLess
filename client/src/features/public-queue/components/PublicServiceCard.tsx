import { Clock3, Layers3 } from "lucide-react";

import { cn } from "../../../lib/utils";

import { formatServiceDuration } from "../../services/constants/service.constants";

import type { PublicQueueService } from "../types/public-queue.types";

interface PublicServiceCardProps {
  service: PublicQueueService;

  selected: boolean;

  disabled?: boolean;

  onSelect: (serviceId: string) => void;
}

export default function PublicServiceCard({
  service,
  selected,
  disabled = false,
  onSelect,
}: PublicServiceCardProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-3 rounded-xl border p-4 transition",

        selected
          ? "border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500"
          : "border-gray-200 bg-white",

        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:border-emerald-300",
      )}
    >
      <div
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",

          selected
            ? "bg-emerald-100 text-emerald-700"
            : "bg-gray-100 text-gray-500",
        )}
      >
        <Layers3 className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold text-gray-900">
          {service.name}
        </p>

        {service.description && (
          <p className="mt-1 break-words text-xs leading-5 text-gray-500">
            {service.description}
          </p>
        )}

        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
          <Clock3 className="size-3.5" />

          {formatServiceDuration(service.estimatedDuration)}
        </p>
      </div>

      <input
        type="radio"
        name="queue-service"
        value={service.id}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(service.id)}
        className="size-5 shrink-0 accent-emerald-600"
      />
    </label>
  );
}
