export interface ReviewResponse {
    id: string;
    venue_id: string;
    user_id: string;
    booking_id: string;
    rating: number;
    comment?: string;
    reviewer_name: string;
    reviewer_avatar?: string;
    created_at: string;
}

export interface CreateReviewRequest {
    booking_id: string;
    rating: number;
    comment?: string;
}

export interface VenueRatingStatsResponse {
    review_count: number;
    average_rating: number;
}
