export interface Category {
  _id: string;
  name: string;
  description?: string;
  unitPrice: number;
  imageUrl?: string;
  imagePublicId?: string;
  examples: string[];
  isActive: boolean;
  usageCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
