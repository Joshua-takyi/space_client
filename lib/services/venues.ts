import { apiClient } from "@/lib/api/client";
import type { VenueResponse, VenueFilterQuery, UpdateVenueRequest, PaginatedResponse, VenueStatus } from "@/types";

export async function getVenueBySlug(slug: string): Promise<VenueResponse> {
    const res = await apiClient.get<VenueResponse>(`/api/v1/venues/slug/${slug}`);
    return res.data;
}

export async function getVenues(params?: VenueFilterQuery): Promise<VenueResponse[]> {
    const res = await apiClient.get<VenueResponse[]>("/api/v1/venues", { params });
    return res.data;
}

// Returns all venues owned by the authenticated host (any status).
export async function getMyVenues(page = 1, pageSize = 20): Promise<PaginatedResponse<VenueResponse>> {
    const res = await apiClient.get<PaginatedResponse<VenueResponse>>("/api/v1/venues/my", {
        params: { page, page_size: pageSize },
    });
    return res.data;
}

// Venue creation uses multipart/form-data — pass a pre-built FormData.
// Setting Content-Type to undefined lets the browser set the correct boundary.
export async function createVenue(formData: FormData): Promise<VenueResponse> {
    const res = await apiClient.post<VenueResponse>("/api/v1/venues", formData, {
        headers: { "Content-Type": undefined },
    });
    return res.data;
}

export async function updateVenue(id: string, data: UpdateVenueRequest): Promise<VenueResponse> {
    const res = await apiClient.patch<VenueResponse>(`/api/v1/venues/${id}`, data);
    return res.data;
}

export async function deleteVenue(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/venues/${id}`);
}

export async function adminListVenues(status = "", page = 1, pageSize = 20): Promise<PaginatedResponse<VenueResponse>> {
    const res = await apiClient.get<PaginatedResponse<VenueResponse>>("/api/v1/admin/venues", {
        params: { status, page, page_size: pageSize },
    });
    return res.data;
}

export async function adminUpdateVenueStatus(id: string, status: VenueStatus): Promise<VenueResponse> {
    const res = await apiClient.patch<VenueResponse>(`/api/v1/admin/venues/${id}/status`, { status });
    return res.data;
}
