
import type {
  QueueStatus,
  TicketStatus,
} from "../../../types/enums";

import {
  QUEUE_ESTIMATION_REASONS,
} from "./queue-estimation.constants";

export type QueueEstimationReason =
  (typeof QUEUE_ESTIMATION_REASONS)[
    keyof typeof QUEUE_ESTIMATION_REASONS
  ];

export interface QueueEstimationTicket {
  id: string;

  ticketNumber: number;

  status: TicketStatus;

  estimatedServiceDuration: number;

  queuedAt: Date;

  calledAt?: Date | null;

  startedAt?: Date | null;
}

export interface QueueEstimationInput {
  ticketId: string;

  ticketStatus: TicketStatus;

  queueStatus: QueueStatus;

  isQueueActive: boolean;

  isBusinessActive: boolean;

  tickets: QueueEstimationTicket[];

  calculatedAt: Date;
}

export interface QueueEstimationResult {
  position: number | null;

  peopleAhead: number | null;

  estimatedWaitMinutes: number | null;

  estimatedServiceStartAt: string | null;

  currentServiceRemainingMinutes: number | null;

  totalActiveCustomers: number;

  isEstimateAvailable: boolean;

  reason: QueueEstimationReason;

  calculatedAt: string;

  algorithmVersion: string;
}
