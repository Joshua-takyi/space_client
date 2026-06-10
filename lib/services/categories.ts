import { apiClient } from "@/lib/api/client";
import type { CategoryResponse, CreateCategoryRequest, UpdateCategoryRequest, PaginatedResponse, PaginationQuery } from "@/types";

export async function listCategories(params?: PaginationQuery): Promise<PaginatedResponse<CategoryResponse>> {
    const res = await apiClient.get<PaginatedResponse<CategoryResponse>>("/api/v1/categories", { params });
    return res.data;
}

export async function createCategory(data: CreateCategoryRequest): Promise<CategoryResponse> {
    const res = await apiClient.post<CategoryResponse>("/api/v1/admin/categories", data);
    return res.data;
}

export async function updateCategory(id: string, data: UpdateCategoryRequest): Promise<CategoryResponse> {
    const res = await apiClient.patch<CategoryResponse>(`/api/v1/admin/categories/${id}`, data);
    return res.data;
}

export async function deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/admin/categories/${id}`);
}
