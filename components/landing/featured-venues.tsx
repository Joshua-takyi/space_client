import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VenueCard } from "./venue-card";
import serverApi from "@/lib/api/server";
import type { VenueResponse } from "@/types";
import Wrapper from "../wrapper";

export function FeaturedVenuesSkeleton() {
    return (
        <section className="py-10 lg:py-20">
            <Wrapper>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-5 lg:gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="space-y-3">
                            <div className="aspect-4/3 rounded-2xl bg-muted animate-pulse" />
                            <div className="space-y-2 px-0.5">
                                <div className="h-4 bg-muted rounded animate-pulse w-4/5" />
                                <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                                <div className="h-3 bg-muted rounded animate-pulse w-1/3 mt-1" />
                            </div>
                        </div>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
}

export async function FeaturedVenues() {
    let venues: VenueResponse[] = [];

    try {
        const res = await serverApi.get<{ data: VenueResponse[] }>("/api/v1/venues?page_size=8");
        venues = res.data ?? [];
    } catch {
        // Render nothing on error — no mock fallback
    }

    if (venues.length === 0) return null;

    return (
        <section className="py-10 lg:py-20">
            <Wrapper>
                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-5 lg:gap-6">
                    {venues.map((venue) => (
                        <VenueCard key={venue.id} venue={venue} />
                    ))}
                </div>

                {/* Mobile view all */}
                <div className="mt-10 flex justify-center sm:hidden">
                    <Button variant="outline" asChild>
                        <Link href="/venues">View all venues</Link>
                    </Button>
                </div>
            </Wrapper>
        </section>
    );
}
