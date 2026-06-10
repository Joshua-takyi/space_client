import serverApi from "@/lib/api/server";
import type { CategoryResponse, PaginatedResponse } from "@/types";

export async function getCategories(): Promise<CategoryResponse[]> {
    const res = await serverApi.get<PaginatedResponse<CategoryResponse>>("/api/v1/categories");
    return res.data;
}
