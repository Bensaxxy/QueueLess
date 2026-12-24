import type {
  CustomerTicketStatus,
} from "../types/customers.types";

const STATUS_CONFIG = {
  WAITING: {
    label: "Waiting",

    className:
      "bg-amber-50 text-amber-700  ",
  },

  CALLED: {
    label: "Called",

    className:
      "bg-primary-50 text-primary-700  ",
  },

  IN_SERVICE: {
    label: "In service",

    className:
      "bg-primary-50 text-primary-700  ",
  },

  COMPLETED: {
    label: "Completed",

    className:
      "bg-primary-50 text-primary-700  ",
  },

  SKIPPED: {
    label: "Skipped",

    className:
      "bg-gray-100 text-gray-600  ",
  },

  CANCELLED: {
    label: "Cancelled",

    className:
      "bg-red-50 text-red-700  ",
  },
} satisfies Record<
  CustomerTicketStatus,
  {
    label: string;

    className: string;
  }
>;

export default function CustomerStatusBadge({
  status,
}: {
  status: CustomerTicketStatus;
}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />

      {config.label}
    </span>
  );
}