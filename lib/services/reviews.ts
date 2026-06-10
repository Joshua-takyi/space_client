import { apiClient } from "@/lib/api/client";
import type {
    CreateReviewRequest,
    ReviewResponse,
    VenueRatingStatsResponse,
    PaginatedResponse,
    PaginationQuery,
} from "@/types";

export async function listVenueReviews(
    venueId: string,
    params?: PaginationQuery,
): Promise<PaginatedResponse<ReviewResponse>> {
    const res = await apiClient.get<PaginatedResponse<ReviewResponse>>(
        `/api/v1/venues/${venueId}/reviews`,
        { params },
    );
    return res.data;
}

export async function createReview(
    venueId: string,
    data: CreateReviewRequest,
): Promise<ReviewResponse> {
    const res = await apiClient.post<ReviewResponse>(`/api/v1/venues/${venueId}/reviews`, data);
    return res.data;
}

export async function getVenueRatingStats(venueId: string): Promise<VenueRatingStatsResponse> {
    const res = await apiClient.get<VenueRatingStatsResponse>(`/api/v1/venues/${venueId}/reviews/stats`);
    return res.data;
}

export async function deleteReview(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/reviews/${id}`);
}
