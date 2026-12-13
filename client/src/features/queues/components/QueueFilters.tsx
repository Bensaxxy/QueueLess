import { Search, Archive, ArrowDownUp } from "lucide-react";

import Input from "../../../components/ui/Input";

import { cn } from "../../../lib/utils";

import { QUEUE_SORT_OPTIONS } from "../constants/queue.constants";

import type {
  QueueStatusFilter,
  QueueArchiveFilter,
  QueueSortField,
  QueueSortOrder,
} from "../types/queue.types";

interface QueueFiltersProps {
  search: string;
  status: QueueStatusFilter;
  archive: QueueArchiveFilter;
  sortBy: QueueSortField;
  sortOrder: QueueSortOrder;

  onSearchChange: (value: string) => void;

  onStatusChange: (value: QueueStatusFilter) => void;

  onArchiveChange: (value: QueueArchiveFilter) => void;

  onSortChange: (sortBy: QueueSortField, sortOrder: QueueSortOrder) => void;
}

const STATUS_OPTIONS: {
  label: string;
  value: QueueStatusFilter;
}[] = [
  {
    label: "All queues",
    value: "all",
  },
  {
    label: "Open",
    value: "OPEN",
  },
  {
    label: "Paused",
    value: "PAUSED",
  },
  {
    label: "Closed",
    value: "CLOSED",
  },
];

export default function QueueFilters({
  search,
  status,
  archive,
  sortBy,
  sortOrder,
  onSearchChange,
  onStatusChange,
  onArchiveChange,
  onSortChange,
}: QueueFiltersProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1">
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search queues..."
            maxLength={100}
            leftIcon={<Search className="size-4" />}
          />
        </div>

        <div className="relative">
          <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

          <select
            aria-label="Sort queues"
            value={`${sortBy}:${sortOrder}`}
            onChange={(event) => {
              const option = QUEUE_SORT_OPTIONS.find(
                (item) =>
                  `${item.sortBy}:${item.sortOrder}` === event.target.value,
              );

              if (option) {
                onSortChange(option.sortBy, option.sortOrder);
              }
            }}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-4 text-sm text-gray-700 outline-none focus:border-emerald-500"
          >
            {QUEUE_SORT_OPTIONS.map((option) => (
              <option
                key={`${option.sortBy}:${option.sortOrder}`}
                value={`${option.sortBy}:${option.sortOrder}`}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {archive !== "archived" ? (
          <div className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={status === option.value}
                onClick={() => onStatusChange(option.value)}
                className={cn(
                  "rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm",

                  status === option.value
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-gray-500 hover:text-gray-900",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm font-medium text-gray-700">Archived queues</p>
        )}

        <button
          type="button"
          aria-pressed={archive === "archived"}
          onClick={() =>
            onArchiveChange(archive === "archived" ? "active" : "archived")
          }
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",

            archive === "archived"
              ? "bg-emerald-50 text-emerald-700"
              : "text-gray-500 hover:bg-gray-100",
          )}
        >
          <Archive className="size-4" />

          {archive === "archived" ? "Back to active queues" : "View archived"}
        </button>
      </div>
    </div>
  );
}
