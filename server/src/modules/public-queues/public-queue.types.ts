
import { QueueStatus } from "../../types/enums";

export type PublicQueueAvailability =
  | "AVAILABLE"
  | "PAUSED"
  | "CLOSED"
  | "FULL"
  | "NO_SERVICES";

export interface PublicQueueService {
  id: string;
  name: string;
  description: string | null;
  estimatedDuration: number;
}

export interface PublicQueueResponse {
  business: {
    name: string;
    slug: string;
    description: string | null;
    logoUrl: string | null;
    address: string | null;
    timezone: string;
  };

  queue: {
    name: string;
    slug: string;
    description: string | null;
    status: QueueStatus;
    maxCapacity: number | null;
    activeTicketCount: number;
    availableCapacity: number | null;
    isFull: boolean;
    canJoin: boolean;
    availability: PublicQueueAvailability;
  };

  services: PublicQueueService[];
}
