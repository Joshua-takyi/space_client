"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    listVenueReviews,
    createReview,
    getVenueRatingStats,
    deleteReview,
} from "@/lib/services/reviews";
import type { CreateReviewRequest, PaginationQuery } from "@/types";

export function useVenueReviews(venueId: string, params?: PaginationQuery) {
    return useQuery({
        queryKey: ["reviews", venueId, params],
        queryFn: () => listVenueReviews(venueId, params),
        enabled: !!venueId,
    });
}

export function useVenueRatingStats(venueId: string) {
    return useQuery({
        queryKey: ["reviews", venueId, "stats"],
        queryFn: () => getVenueRatingStats(venueId),
        enabled: !!venueId,
    });
}

export function useCreateReview(venueId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateReviewRequest) => createReview(venueId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reviews", venueId] });
        },
    });
}

export function useDeleteReview(venueId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteReview(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reviews", venueId] });
        },
    });
}
