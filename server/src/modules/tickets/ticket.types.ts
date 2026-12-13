import type { TicketStatus } from "../../types/enums";

export interface PublicTicketResponse {
  id: string;

  ticketNumber: number;

  ticketCode: string;

  customerName: string;

  serviceName: string;

  estimatedServiceDuration: number;

  status: TicketStatus;

  joinedAt: string;

  queuedAt: string;
}

export interface JoinQueueResponse {
  ticket: PublicTicketResponse;

  business: {
    name: string;

    slug: string;

    logoUrl: string | null;
  };

  queue: {
    name: string;

    slug: string;
  };

  alreadyCreated: boolean;
}
