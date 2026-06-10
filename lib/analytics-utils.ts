import { timeAgo } from "@/lib/utils";
import type { MockTransaction } from "@/lib/mockup/dashboard";
import type { RecentBookingResponse } from "@/types";

const STATUS_MAP: Record<string, MockTransaction["status"]> = {
    pending: "pending",
    confirmed: "success",
    completed: "success",
    rejected: "failed",
    cancelled: "refunded",
};

export function bookingsToTransactions(bookings: RecentBookingResponse[]): MockTransaction[] {
    return bookings.map((b) => ({
        id: b.id,
        label: b.venue_name,
        subtitle: `Booking by ${b.guest_name}`,
        amount: b.amount,
        currency: b.currency,
        status: STATUS_MAP[b.status] ?? "pending",
        time: timeAgo(b.created_at),
        type: "credit",
    }));
}
