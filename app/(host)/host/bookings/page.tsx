"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useHostBookings, useUpdateBookingStatus, useCancelBooking } from "@/hooks/use-bookings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BookingStatus } from "@/types";

const STATUS_COLORS: Record<BookingStatus, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-slate-100 text-slate-600",
};

export default function HostBookingsPage() {
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 20;
    const queryClient = useQueryClient();

    const { data, isLoading } = useHostBookings(statusFilter, page, pageSize);
    const { mutate: updateStatus, isPending: isUpdating } = useUpdateBookingStatus();
    const { mutate: cancelBooking, isPending: isCancelling } = useCancelBooking();

    const bookings = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / pageSize);

    function handleDecide(id: string, status: "confirmed" | "rejected") {
        updateStatus(
            { id, data: { status } },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ["analytics", "host"] });
                    toast.success(status === "confirmed" ? "Booking confirmed" : "Booking declined");
                },
                onError: () => toast.error("Failed to update booking"),
            }
        );
    }

    function handleCancel(id: string) {
        if (!confirm("Cancel this booking?")) return;
        cancelBooking(
            { id, data: { reason: "Cancelled by host" } },
            {
                onSuccess: () => toast.success("Booking cancelled"),
                onError: () => toast.error("Failed to cancel booking"),
            }
        );
    }

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
                    <p className="text-muted-foreground text-sm mt-1">{total} total bookings</p>
                </div>

                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === "all" ? "" : v); setPage(1); }}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <p className="text-muted-foreground text-sm py-12 text-center">No bookings found.</p>
            ) : (
                <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/30 border-b">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium">Venue</th>
                                <th className="text-left px-4 py-3 font-medium">Guest</th>
                                <th className="text-left px-4 py-3 font-medium">Date</th>
                                <th className="text-left px-4 py-3 font-medium">Amount</th>
                                <th className="text-left px-4 py-3 font-medium">Status</th>
                                <th className="text-right px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {bookings.map((b) => (
                                <tr key={b.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-4 py-3 font-medium truncate max-w-[200px]">{b.venue_name}</td>
                                    <td className="px-4 py-3 text-muted-foreground truncate max-w-[180px]">{b.guest_name}</td>
                                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                                        {new Date(b.start_time).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {b.currency} {(b.total_price ?? 0).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge className={`text-xs font-medium border-0 capitalize ${STATUS_COLORS[b.status]}`}>
                                            {b.status}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        {b.status === "pending" ? (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" disabled={isUpdating} onClick={() => handleDecide(b.id, "rejected")}>
                                                    Decline
                                                </Button>
                                                <Button size="sm" disabled={isUpdating} onClick={() => handleDecide(b.id, "confirmed")}>
                                                    Confirm
                                                </Button>
                                            </div>
                                        ) : b.status === "confirmed" ? (
                                            <Button size="sm" variant="destructive" disabled={isCancelling} onClick={() => handleCancel(b.id)}>
                                                Cancel
                                            </Button>
                                        ) : null}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                            Previous
                        </Button>
                        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
