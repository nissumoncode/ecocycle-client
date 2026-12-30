import type { CollectionRequest } from "@/features/requests/types/request.types";

export interface CustomerDashboardData {
  stats: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  statusOverview: Array<{ status: string; count: number }>;
  recentRequests: CollectionRequest[];
}

export interface OperatorDashboardData {
  stats: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeight: number;
  };
  categoryDistribution: Array<{
    category: string;
    weight: number;
    count: number;
  }>;
  monthlyCollections: Array<{
    month: string;
    requests: number;
    collectedWeight: number;
  }>;
  dailyCollections: Array<{
    date: string;
    weight: number;
  }>;
  statusDistribution: Array<{ status: string; count: number }>;
  recentRequests: CollectionRequest[];
}

export interface AdminDashboardData {
  stats: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalNonRecycledWaste: number;
    totalRevenue: number;
  };
  monthlyCollections: Array<{
    month: string;
    requests: number;
    collectedWeight: number;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    transactions: number;
  }>;
  categoryDistribution: Array<{
    category: string;
    collectedWeight: number;
    estimatedWeight: number;
    requests: number;
  }>;
  recycledVsNonRecycled: Array<{ name: string; weight: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
  areaStats: Array<{
    city: string;
    areaName: string;
    requests: number;
    collectedWeight: number;
  }>;
  recyclingCenterPerformance: Array<{
    centerId: string;
    centerName: string;
    records: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
  }>;
  recentRequests: CollectionRequest[];
}
