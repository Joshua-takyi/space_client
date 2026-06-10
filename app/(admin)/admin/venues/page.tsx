"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAdminVenues, useAdminUpdateVenueStatus } from "@/hooks/use-venues";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { VenueStatus } from "@/types";

const STATUS_COLORS: Record<VenueStatus, string> = {
    active: "bg-green-100 text-green-700",
    expired: "bg-amber-100 text-amber-700",
    suspended: "bg-red-100 text-red-700",
    draft: "bg-slate-100 text-slate-600",
};

const NEXT_STATUSES: Partial<Record<VenueStatus, VenueStatus[]>> = {
    active: ["suspended"],
    suspended: ["active"],
    expired: ["active"],
    draft: ["active"],
};

export default function AdminVenuesPage() {
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const { data, isLoading } = useAdminVenues(statusFilter, page, pageSize);
    const { mutate: updateStatus, isPending } = useAdminUpdateVenueStatus();

    function handleStatusChange(id: string, newStatus: VenueStatus) {
        updateStatus(
            { id, status: newStatus },
            {
                onSuccess: () => toast.success(`Venue ${newStatus}`),
                onError: () => toast.error("Failed to update status"),
            }
        );
    }

    const venues = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / pageSize);

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Venue Moderation</h1>
                    <p className="text-muted-foreground text-sm mt-1">{total} total venues</p>
                </div>

                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === "all" ? "" : v); setPage(1); }}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                </div>
            ) : venues.length === 0 ? (
                <p className="text-muted-foreground text-sm py-12 text-center">No venues found.</p>
            ) : (
                <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/30 border-b">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium">Name</th>
                                <th className="text-left px-4 py-3 font-medium">City</th>
                                <th className="text-left px-4 py-3 font-medium">Host</th>
                                <th className="text-left px-4 py-3 font-medium">Status</th>
                                <th className="text-right px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {venues.map((venue) => {
                                const nextStatuses = NEXT_STATUSES[venue.status as VenueStatus] ?? [];
                                return (
                                    <tr key={venue.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-4 py-3 font-medium truncate max-w-[200px]">{venue.name}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{venue.city}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{venue.host_name}</td>
                                        <td className="px-4 py-3">
                                            <Badge className={`text-xs font-medium border-0 ${STATUS_COLORS[venue.status as VenueStatus] ?? ""}`}>
                                                {venue.status}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex gap-2 justify-end">
                                                {nextStatuses.map((s) => (
                                                    <Button
                                                        key={s}
                                                        size="sm"
                                                        variant={s === "suspended" ? "destructive" : "outline"}
                                                        disabled={isPending}
                                                        onClick={() => handleStatusChange(venue.id, s)}
                                                    >
                                                        {s === "suspended" ? "Suspend" : "Activate"}
                                                    </Button>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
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
