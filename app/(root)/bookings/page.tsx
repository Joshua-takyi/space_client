"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { StarRating } from "@/components/venue/star-rating";
import { Textarea } from "@/components/ui/textarea";
import { useMyBookings, useCancelBooking } from "@/hooks/use-bookings";
import { useVerifyPayment } from "@/hooks/use-payments";
import { useCreateReview } from "@/hooks/use-reviews";
import type { BookingResponse, BookingStatus } from "@/types";

// ── Status helpers ────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<BookingStatus, string> = {
    pending:   "Pending",
    confirmed: "Confirmed",
    rejected:  "Rejected",
    cancelled: "Cancelled",
    completed: "Completed",
};

const STATUS_VARIANT: Record<BookingStatus, "default" | "secondary" | "destructive" | "outline"> = {
    pending:   "outline",
    confirmed: "default",
    rejected:  "destructive",
    cancelled: "secondary",
    completed: "default",
};

const STATUS_CLASS: Record<BookingStatus, string> = {
    pending:   "border-yellow-400 text-yellow-600",
    confirmed: "bg-blue-600 text-white border-transparent",
    rejected:  "",
    cancelled: "",
    completed: "bg-emerald-600 text-white border-transparent",
};

function fmt(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
        month: "short", day: "numeric", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}

function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString(undefined, {
        month: "short", day: "numeric", year: "numeric",
    });
}

// ── Review dialog ─────────────────────────────────────────────────────────────

function ReviewDialog({
    booking,
    open,
    onClose,
}: {
    booking: BookingResponse;
    open: boolean;
    onClose: () => void;
}) {
    const venueId = booking.venue?.id ?? booking.venue_id;
    const { mutate: submit, isPending } = useCreateReview(venueId);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!rating) { toast.error("Please select a rating."); return; }
        submit(
            { booking_id: booking.id, rating, comment: comment.trim() || undefined },
            {
                onSuccess: () => { toast.success("Review submitted!"); onClose(); },
                onError: (err) => toast.error(err.message),
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Leave a Review</DialogTitle>
                    {booking.venue && (
                        <p className="text-sm text-muted-foreground truncate">{booking.venue.name}</p>
                    )}
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <StarRating value={rating} onChange={setRating} size="lg" />
                    <Textarea
                        placeholder="Share your experience… (optional)"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        className="resize-none text-sm"
                        maxLength={2000}
                    />
                    <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isPending || !rating}>
                            {isPending ? "Submitting…" : "Submit"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

// ── Booking card ──────────────────────────────────────────────────────────────

function BookingCard({ booking }: { booking: BookingResponse }) {
    const { mutate: cancel, isPending: cancelling } = useCancelBooking();
    const [reviewOpen, setReviewOpen] = useState(false);

    const canCancel = booking.status === "pending" || booking.status === "confirmed";
    const canReview = booking.status === "completed";

    function handleCancel() {
        if (!confirm("Cancel this booking?")) return;
        cancel(
            { id: booking.id },
            { onSuccess: () => toast.success("Booking cancelled."), onError: (e) => toast.error(e.message) },
        );
    }

    return (
        <>
            <div className="rounded-xl border bg-card p-5 space-y-4 hover:shadow-sm transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="font-semibold text-base truncate">
                            {booking.venue?.name ?? "Venue"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {booking.venue
                                ? [booking.venue.city, booking.venue.country].filter(Boolean).join(", ")
                                : booking.venue_id}
                        </p>
                    </div>
                    <Badge
                        variant={STATUS_VARIANT[booking.status]}
                        className={`shrink-0 capitalize ${STATUS_CLASS[booking.status]}`}
                    >
                        {STATUS_LABEL[booking.status]}
                    </Badge>
                </div>

                <Separator />

                {/* Details */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <Detail label="Check-in"  value={fmt(booking.start_time)} />
                    <Detail label="Check-out" value={fmt(booking.end_time)} />
                    {booking.event_type && <Detail label="Event" value={booking.event_type} />}
                    {booking.guests      && <Detail label="Guests" value={String(booking.guests)} />}
                    {booking.total_price != null && (
                        <Detail
                            label="Total"
                            value={`${booking.currency} ${booking.total_price.toLocaleString()}`}
                            highlight
                        />
                    )}
                    <Detail label="Booked on" value={fmtDate(booking.created_at)} />
                </div>

                {/* Cancellation reason */}
                {booking.cancellation_reason && (
                    <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                        Reason: {booking.cancellation_reason}
                    </p>
                )}

                {/* Actions */}
                {(canCancel || canReview) && (
                    <div className="flex gap-2 justify-end pt-1">
                        {canCancel && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancel}
                                disabled={cancelling}
                            >
                                {cancelling ? "Cancelling…" : "Cancel Booking"}
                            </Button>
                        )}
                        {canReview && (
                            <Button size="sm" variant="outline" onClick={() => setReviewOpen(true)}>
                                Leave a Review
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {canReview && (
                <ReviewDialog
                    booking={booking}
                    open={reviewOpen}
                    onClose={() => setReviewOpen(false)}
                />
            )}
        </>
    );
}

function Detail({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={`text-sm font-medium ${highlight ? "text-primary" : ""}`}>{value}</p>
        </div>
    );
}

// ── Verification banner ───────────────────────────────────────────────────────

type VerifyState = "idle" | "loading" | "success" | "failed";

function VerifyBanner({ state }: { state: VerifyState }) {
    if (state === "idle") return null;

    const configs = {
        loading: { bg: "bg-blue-50 border-blue-200",   text: "text-blue-800",   msg: "Verifying your payment…" },
        success: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", msg: "Payment confirmed! Your booking request has been sent to the host." },
        failed:  { bg: "bg-red-50 border-red-200",     text: "text-red-800",    msg: "Payment verification failed. Please contact support if you were charged." },
    } as const;

    const c = configs[state];
    return (
        <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${c.bg} ${c.text}`}>
            {state === "loading" && (
                <span className="inline-block mr-2 animate-spin">⟳</span>
            )}
            {c.msg}
        </div>
    );
}

// ── Skeletons ─────────────────────────────────────────────────────────────────

function BookingSkeleton() {
    return (
        <div className="rounded-xl border p-5 space-y-4">
            <div className="flex justify-between">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-px w-full" />
            <div className="grid grid-cols-2 gap-3">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
        </div>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type Tab = "all" | BookingStatus;

const TABS: { key: Tab; label: string }[] = [
    { key: "all",       label: "All" },
    { key: "pending",   label: "Pending" },
    { key: "confirmed", label: "Confirmed" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
    { key: "rejected",  label: "Rejected" },
];

export default function BookingsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const reference = searchParams.get("reference") ?? searchParams.get("trxref");

    const [verifyState, setVerifyState] = useState<VerifyState>(reference ? "loading" : "idle");
    const [activeTab, setActiveTab] = useState<Tab>("all");
    const [page, setPage] = useState(1);

    const { mutate: verifyPayment } = useVerifyPayment();
    const verified = useRef(false);

    // Auto-verify once on mount when reference is present.
    useEffect(() => {
        if (!reference || verified.current) return;
        verified.current = true;

        verifyPayment(reference, {
            onSuccess: () => {
                setVerifyState("success");
                // Clean the reference from the URL without reloading the page.
                router.replace("/bookings", { scroll: false });
            },
            onError: () => {
                setVerifyState("failed");
                router.replace("/bookings", { scroll: false });
            },
        });
    }, [reference, verifyPayment, router]);

    const { data, isLoading } = useMyBookings({ page, page_size: 10 });

    const bookings = data?.data ?? [];
    const filtered = activeTab === "all"
        ? bookings
        : bookings.filter((b) => b.status === activeTab);

    const totalPages = data?.total_pages ?? 1;

    return (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <h1 className="text-2xl font-bold">My Bookings</h1>

            <VerifyBanner state={verifyState} />

            {/* Tabs */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar border-b pb-0">
                {TABS.map(({ key, label }) => (
                    <button
                        key={key}
                        onClick={() => { setActiveTab(key); setPage(1); }}
                        className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                            activeTab === key
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* List */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <BookingSkeleton key={i} />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
                    {activeTab === "all" ? "You have no bookings yet." : `No ${activeTab} bookings.`}
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(b => <BookingCard key={b.id} booking={b} />)}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                        Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">{page} / {totalPages}</span>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                        Next
                    </Button>
                </div>
            )}
        </main>
    );
}
