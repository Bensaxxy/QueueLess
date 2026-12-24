export type BusinessResourceType = "queue" | "service";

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

export interface BusinessResourceOption extends BusinessResource {
  label: string;
  value: string;
}

export interface BusinessResourceGroups {
  active: BusinessResourceOption[];
  inactive: BusinessResourceOption[];
}
