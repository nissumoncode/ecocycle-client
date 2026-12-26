import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type {
  AdminDashboardData,
  CustomerDashboardData,
  OperatorDashboardData,
} from "../types/dashboard.types";

export const dashboardService = {
  async getCustomerDashboard(): Promise<CustomerDashboardData> {
    const response = await apiClient.get<ApiResponse<CustomerDashboardData>>(
      "/dashboard/customer"
    );
    return response.data.data;
  },

  async getOperatorDashboard(): Promise<OperatorDashboardData> {
    const response = await apiClient.get<ApiResponse<OperatorDashboardData>>(
      "/dashboard/operator"
    );
    return response.data.data;
  },

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const response = await apiClient.get<ApiResponse<AdminDashboardData>>(
      "/dashboard/admin"
    );
    return response.data.data;
  },
};
