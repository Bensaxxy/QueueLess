import { cn } from "../../../lib/utils";

import { TICKET_STATUS_CONFIG } from "../constants/customer-ticket.constants";

import type { TicketStatus } from "../types/customer-ticket.types";

interface TicketStatusBadgeProps {
  status: TicketStatus;
}

const TicketStatusBadge = ({ status }: TicketStatusBadgeProps) => {
  const config = TICKET_STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
        config.className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />

      {config.label}
    </span>
  );
};

export default TicketStatusBadge;
