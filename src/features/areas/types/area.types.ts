export interface Area {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  usageCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AreaInput {
  name: string;
  city: string;
  description?: string;
  isActive?: boolean;
}
