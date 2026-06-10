"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, PencilEdit01Icon, Delete02Icon, Building04Icon } from "@hugeicons/core-free-icons";
import { useMyVenues, useDeleteVenue } from "@/hooks/use-venues";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { VenueResponse } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
    active: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
    draft: "bg-slate-100 text-slate-600 dark:bg-slate-900/20 dark:text-slate-400",
    expired: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
    suspended: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
};

export default function HostVenuesPage() {
    const { data, isLoading, error } = useMyVenues(1, 50);
    const { mutate: doDelete, isPending: isDeleting } = useDeleteVenue();
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const venues = data?.data ?? [];

    function handleDeleteConfirm() {
        if (!deletingId) return;
        doDelete(deletingId, {
            onSuccess: () => {
                toast.success("Venue deleted.");
                setDeletingId(null);
            },
            onError: (err: Error) => {
                toast.error(err.message ?? "Failed to delete venue.");
                setDeletingId(null);
            },
        });
    }

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">My venues</h1>
                    {data?.total != null && (
                        <p className="text-muted-foreground text-sm mt-1">
                            {data.total} venue{data.total !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>
                <Button asChild>
                    <Link href="/host/venues/new">
                        <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                        Add venue
                    </Link>
                </Button>
            </div>

            {isLoading && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="rounded-2xl border overflow-hidden">
                            <Skeleton className="aspect-video w-full" />
                            <div className="p-4 space-y-3">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                                <Skeleton className="h-3 w-1/3" />
                                <div className="flex gap-2 pt-1">
                                    <Skeleton className="h-8 flex-1" />
                                    <Skeleton className="h-8 w-20" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!isLoading && error && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                    <p className="text-sm text-destructive">{(error as Error).message ?? "Failed to load venues."}</p>
                </div>
            )}

            {!isLoading && !error && venues.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="size-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                        <HugeiconsIcon icon={Building04Icon} size={28} strokeWidth={1.5} className="text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg">No venues yet</h3>
                    <p className="text-muted-foreground text-sm mt-1 mb-4">
                        List your first space to start getting bookings.
                    </p>
                    <Button asChild>
                        <Link href="/host/venues/new">
                            <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                            List a venue
                        </Link>
                    </Button>
                </div>
            )}

            {!isLoading && venues.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {venues.map((venue) => (
                        <VenueCard key={venue.id} venue={venue} onDelete={() => setDeletingId(venue.id)} />
                    ))}
                </div>
            )}

            <Dialog open={!!deletingId} onOpenChange={(open) => { if (!open && !isDeleting) setDeletingId(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this venue?</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        This action can&apos;t be undone. The venue listing will be permanently removed.
                    </p>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingId(null)} disabled={isDeleting}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteConfirm} disabled={isDeleting}>
                            {isDeleting ? "Deleting…" : "Delete venue"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function VenueCard({ venue, onDelete }: { venue: VenueResponse; onDelete: () => void }) {
    const statusClass = STATUS_STYLES[venue.status] ?? STATUS_STYLES.draft;

    return (
        <Card className="overflow-hidden rounded-2xl p-0 gap-0">
            <div className="relative aspect-video bg-muted">
                {venue.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={venue.thumbnail_url}
                        alt={venue.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <HugeiconsIcon icon={Building04Icon} size={32} strokeWidth={1.5} className="text-muted-foreground" />
                    </div>
                )}
                <span className={cn("absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full capitalize", statusClass)}>
                    {venue.status}
                </span>
            </div>

            <CardContent className="p-4 space-y-1">
                <h3 className="font-semibold text-base leading-tight line-clamp-1">{venue.name}</h3>
                <p className="text-sm text-muted-foreground">
                    {[venue.city, venue.country].filter(Boolean).join(", ")}
                </p>

                {(venue.price_per_hour != null || venue.price_per_day != null) && (
                    <p className="text-sm text-muted-foreground">
                        {venue.price_per_hour != null && (
                            <span>
                                {venue.currency} {venue.price_per_hour}/hr
                            </span>
                        )}
                        {venue.price_per_hour != null && venue.price_per_day != null && (
                            <span className="mx-1.5">·</span>
                        )}
                        {venue.price_per_day != null && (
                            <span>
                                {venue.currency} {venue.price_per_day}/day
                            </span>
                        )}
                    </p>
                )}

                <div className="flex items-center gap-2 pt-3">
                    <Button asChild size="sm" className="flex-1 gap-1.5">
                        <Link href={`/host/venues/${venue.id}/edit`}>
                            <HugeiconsIcon icon={PencilEdit01Icon} size={14} strokeWidth={2} />
                            Edit
                        </Link>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onDelete}
                        className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/20"
                    >
                        <HugeiconsIcon icon={Delete02Icon} size={14} strokeWidth={2} />
                        Delete
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
