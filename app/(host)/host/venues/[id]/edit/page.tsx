"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { useMyVenueByID } from "@/hooks/use-venues";
import { listCategories } from "@/lib/services/categories";
import { UpdateVenueForm } from "@/components/host/update-venue-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditVenuePage() {
    const { id } = useParams<{ id: string }>();

    const { data: venue, isLoading: venueLoading, error: venueError } = useMyVenueByID(id);
    const { data: categoriesPage, isLoading: catsLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: () => listCategories({ page: 1, page_size: 100 }),
    });

    const categories = categoriesPage?.data ?? [];
    const isLoading = venueLoading || catsLoading;

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto">
            <div className="mb-8">
                <Link
                    href="/host/venues"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={14} strokeWidth={2} />
                    Back to my venues
                </Link>
                <h1 className="text-2xl font-bold tracking-tight">Edit venue</h1>
                {venue && <p className="text-muted-foreground text-sm mt-1">{venue.name}</p>}
            </div>

            {isLoading && <EditFormSkeleton />}

            {!isLoading && venueError && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                    <p className="text-sm text-destructive">
                        {(venueError as Error).message ?? "Failed to load venue data."}
                    </p>
                </div>
            )}

            {!isLoading && venue && (
                <UpdateVenueForm venue={venue} categories={categories} />
            )}
        </div>
    );
}

function EditFormSkeleton() {
    return (
        <div className="space-y-10">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="grid md:grid-cols-[220px_1fr] gap-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-40" />
                    </div>
                    <div className="space-y-4">
                        <Skeleton className="h-9 w-full" />
                        <Skeleton className="h-9 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
