import { Suspense } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateVenueForm } from "@/components/host/create-venue-form";
import { getCategories } from "@/lib/services/categories.server";
import { getAmenities } from "@/lib/services/amenities.server";

// Opt this page into PPR — static shell renders immediately,
// the async form loader streams in when the server data is ready.
export const experimental_ppr = true;

export const metadata = {
    title: "List a new venue — SpaceBook",
};

export default function NewVenuePage() {
    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto">
            {/* Static shell — zero-latency */}
            <div className="mb-8">
                <Link
                    href="/host"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={14} strokeWidth={2} />
                    Back to dashboard
                </Link>
                <h1 className="text-2xl font-bold tracking-tight">List a new venue</h1>
                <p className="text-muted-foreground text-sm mt-1">Fill in the details below. You can always edit them later.</p>
            </div>

            {/* Dynamic — streamed once categories & amenities are fetched */}
            <Suspense fallback={<FormSkeleton />}>
                <VenueFormLoader />
            </Suspense>
        </div>
    );
}

async function VenueFormLoader() {
    const [categories, amenities] = await Promise.all([getCategories().catch(() => []), getAmenities().catch(() => [])]);

    return <CreateVenueForm categories={categories} amenities={amenities} />;
}

function FormSkeleton() {
    return (
        <div className="space-y-10">
            {Array.from({ length: 3 }).map((_, i) => (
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
