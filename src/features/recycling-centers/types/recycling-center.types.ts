export interface RecyclingCenter {
  _id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  notes?: string;
  isActive: boolean;
  usageCount?: number;
  totalRecycled?: number;
  createdAt?: string;
}

export interface RecyclingCenterInput {
  name: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  notes?: string;
  isActive?: boolean;
}
