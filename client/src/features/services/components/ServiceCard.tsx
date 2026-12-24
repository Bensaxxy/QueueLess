
import {
  Clock3,
  Layers3,
  Pencil,
  CirclePause,
  CircleCheck,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import { cn } from "../../../lib/utils";

import {
  formatServiceDuration,
} from "../constants/service.constants";

import ServiceNavigationActions from "./ServiceNavigationActions";

import type {
  Service,
} from "../types/service.types";

interface ServiceCardProps {
  service: Service;
  onEdit: (service: Service) => void;
  onChangeStatus: (service: Service) => void;
}

const ServiceCard = ({
  service,
  onEdit,
  onChangeStatus,
}: ServiceCardProps) => {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
            service.isActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-gray-100 text-gray-400"
          )}
        >
          <Layers3
            size={24}
            strokeWidth={1.8}
          />
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium",
            service.isActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              service.isActive
                ? "bg-emerald-500"
                : "bg-gray-400"
            )}
          />

          {service.isActive
            ? "Active"
            : "Inactive"}
        </span>
      </div>

      <div className="mt-5 flex-1">
        <h2 className="break-words text-base font-semibold text-gray-900">
          {service.name}
        </h2>

        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-500">
          {service.description ||
            "No description provided."}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-3">
        <Clock3
          size={18}
          className="shrink-0 text-gray-400"
        />

        <span className="text-sm font-medium text-gray-700">
          {formatServiceDuration(
            service.estimatedDuration
          )}
        </span>

        <span className="ml-auto text-xs text-gray-400">
          Est. duration
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(service)}
        >
          <Pencil size={15} />

          Edit
        </Button>

        <button
          type="button"
          onClick={() =>
            onChangeStatus(service)
          }
          className={cn(
            "ml-auto inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition",
            service.isActive
              ? "text-gray-500 hover:bg-red-50 hover:text-red-600"
              : "text-emerald-700 hover:bg-emerald-50"
          )}
        >
          {service.isActive ? (
            <CirclePause size={16} />
          ) : (
            <CircleCheck size={16} />
          )}

          {service.isActive
            ? "Deactivate"
            : "Activate"}
        </button>
      </div>

      <ServiceNavigationActions
        serviceId={service.id}
        className="mt-3"
      />
    </article>
  );
};

export default ServiceCard;
