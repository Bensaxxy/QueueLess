import type { QueueStatus } from "../../queues/types/queue.types";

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

export interface PublicQueueBusiness {
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  address: string | null;
  timezone: string;
}

export interface PublicQueueDetails {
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
}

export interface PublicQueueResponse {
  business: PublicQueueBusiness;
  queue: PublicQueueDetails;
  services: PublicQueueService[];
}
