
import type {
  QueueStatus,
  TicketStatus,
} from "../../../types/enums";

import type {
  QueueEstimationResult,
} from "../estimation/queue-estimation.types";

export interface CustomerTicketResponse {
  ticket: {
    id: string;

    ticketNumber: number;

    ticketCode: string;

    customerName: string;

    serviceName: string;

    estimatedServiceDuration: number;

    status: TicketStatus;

    joinedAt: string;

    queuedAt: string;

    calledAt: string | null;

    startedAt: string | null;

    completedAt: string | null;

    skippedAt: string | null;

    cancelledAt: string | null;

    updatedAt: string;

    canCancel: boolean;
  };

  business: {
    name: string;

    slug: string;

    logoUrl: string | null;

    address: string | null;

    timezone: string;

    isActive: boolean;
  };

  queue: {
    name: string;

    slug: string;

    status: QueueStatus;

    isActive: boolean;
  };

  estimation: QueueEstimationResult;
}

export interface CancelCustomerTicketResponse
  extends CustomerTicketResponse {
  alreadyCancelled: boolean;
}
