import { apiClient } from "@/lib/api/client";
import type { AmenityResponse, PaginatedResponse, PaginationQuery } from "@/types";

export async function listAmenities(params?: PaginationQuery): Promise<PaginatedResponse<AmenityResponse>> {
    const res = await apiClient.get<PaginatedResponse<AmenityResponse>>("/api/v1/amenities", { params });
    return res.data;
}

export async function createAmenity(formData: FormData): Promise<AmenityResponse> {
    const res = await apiClient.post<AmenityResponse>("/api/v1/admin/amenities", formData, {
        headers: { "Content-Type": undefined },
    });
    return res.data;
}

export async function updateAmenity(id: string, formData: FormData): Promise<AmenityResponse> {
    const res = await apiClient.patch<AmenityResponse>(`/api/v1/admin/amenities/${id}`, formData, {
        headers: { "Content-Type": undefined },
    });
    return res.data;
}

export async function deleteAmenity(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/admin/amenities/${id}`);
}
