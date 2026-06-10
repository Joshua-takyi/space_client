"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { StarRating, RatingSummary } from "./star-rating";
import { useVenueReviews, useVenueRatingStats, useCreateReview } from "@/hooks/use-reviews";
import { useAuthStore } from "@/store/auth-store";
import type { PaginationQuery } from "@/types";

interface ReviewsSectionProps {
    venueId: string;
    completedBookingId?: string; // if the current user has a completed booking, pass its ID
}

export function ReviewsSection({ venueId, completedBookingId }: ReviewsSectionProps) {
    const user = useAuthStore((s) => s.user);

    const [page, setPage] = useState(1);
    const pq: PaginationQuery = { page, page_size: 5 };

    const { data: statsData } = useVenueRatingStats(venueId);
    const { data, isLoading } = useVenueReviews(venueId, pq);
    const { mutate: submitReview, isPending } = useCreateReview(venueId);

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitted, setSubmitted] = useState(false);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!rating) { toast.error("Please select a star rating."); return; }
        if (!completedBookingId) return;
        submitReview(
            { booking_id: completedBookingId, rating, comment: comment.trim() || undefined },
            {
                onSuccess: () => {
                    toast.success("Review submitted!");
                    setSubmitted(true);
                },
                onError: (err) => toast.error(err.message),
            },
        );
    }

    const reviews = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = data?.total_pages ?? 1;

    return (
        <section className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Reviews</h2>
                {statsData && (
                    <RatingSummary
                        average={statsData.average_rating}
                        count={statsData.review_count}
                    />
                )}
            </div>

            {/* Write a review */}
            {user && completedBookingId && !submitted && (
                <>
                    <div className="rounded-xl border bg-muted/30 p-5 space-y-4">
                        <p className="text-sm font-medium">Leave a review</p>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <StarRating value={rating} onChange={setRating} size="lg" />
                            <Textarea
                                placeholder="Share your experience… (optional)"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                rows={3}
                                className="resize-none text-sm"
                                maxLength={2000}
                            />
                            <Button type="submit" disabled={isPending || !rating} size="sm">
                                {isPending ? "Submitting…" : "Submit Review"}
                            </Button>
                        </form>
                    </div>
                    <Separator />
                </>
            )}

            {/* List */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-20 rounded-xl bg-muted/40 animate-pulse" />
                    ))}
                </div>
            ) : reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
            ) : (
                <div className="space-y-5">
                    {reviews.map((rv) => (
                        <div key={rv.id} className="space-y-2">
                            <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8">
                                    <AvatarImage src={rv.reviewer_avatar} />
                                    <AvatarFallback>{rv.reviewer_name.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{rv.reviewer_name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {new Date(rv.created_at).toLocaleDateString(undefined, {
                                            year: "numeric", month: "short", day: "numeric",
                                        })}
                                    </p>
                                </div>
                                <StarRating value={rv.rating} readonly size="sm" />
                            </div>
                            {rv.comment && (
                                <p className="text-sm text-muted-foreground leading-relaxed pl-11">
                                    {rv.comment}
                                </p>
                            )}
                            <Separator className="mt-4" />
                        </div>
                    ))}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 pt-2">
                            <Button
                                variant="outline" size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                {page} / {totalPages}
                            </span>
                            <Button
                                variant="outline" size="sm"
                                disabled={page >= totalPages || reviews.length < (total > 0 ? 5 : 1)}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
