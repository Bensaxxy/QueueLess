export interface BusinessResource {
  id: string;
  name: string;
  isActive: boolean;
}

export interface BusinessResourcesResponse {
  queues: BusinessResource[];
  services: BusinessResource[];
  generatedAt: string;
}

export interface QueueResourceDocument {
  _id: {
    toString(): string;
  };

  name: string;

  isArchived: boolean;
}

export interface ServiceResourceDocument {
  _id: {
    toString(): string;
  };

  name: string;

  isActive: boolean;
}
