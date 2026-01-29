export interface ResourceAvailability {
  days: string[];
  startTime: string;
  endTime: string;
}

export interface ResourceRules {
  minDuration: number; // en minutes
  maxDuration: number; // en minutes
}

export interface Resource {
  id: string;
  name: string;
  description: string;
  capacity: number;
  isActive: boolean;
  availability: ResourceAvailability;
  rules: ResourceRules;
  createdAt?: string;
  updatedAt?: string;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  reservedBy?: string;
}

export interface ResourceWithSlots extends Resource {
  slots: TimeSlot[];
}

export interface CreateResourceRequest {
  name: string;
  description: string;
  capacity: number;
  isActive: boolean;
  availability: ResourceAvailability;
  rules: ResourceRules;
}

export type UpdateResourceRequest = Partial<CreateResourceRequest>;
