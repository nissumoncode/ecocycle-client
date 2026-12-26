import apiClient, { publicApiClient } from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { Category, PaginatedResult } from "../types/category.types";

export const categoryService = {
  async getActiveCategories(search?: string): Promise<Category[]> {
    const response = await publicApiClient.get<ApiResponse<Category[]>>(
      "/categories",
      { params: search ? { search } : undefined }
    );
    return response.data.data;
  },

  async getCategoryById(id: string): Promise<Category> {
    const response = await publicApiClient.get<ApiResponse<Category>>(
      `/categories/${encodeURIComponent(id)}`
    );
    return response.data.data;
  },

  async getAdminCategories(params?: {
    search?: string;
    status?: string;
    sort?: "newest" | "oldest" | "name-asc" | "name-desc";
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<Category>> {
    const response = await apiClient.get<ApiResponse<PaginatedResult<Category>>>(
      "/categories/admin",
      { params }
    );
    return response.data.data;
  },

  async createCategory(formData: FormData): Promise<Category> {
    const response = await apiClient.post<ApiResponse<Category>>(
      "/categories",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data.data;
  },

  async updateCategory(id: string, formData: FormData): Promise<Category> {
    const response = await apiClient.patch<ApiResponse<Category>>(
      `/categories/${encodeURIComponent(id)}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/categories/${encodeURIComponent(id)}`);
  },
};
