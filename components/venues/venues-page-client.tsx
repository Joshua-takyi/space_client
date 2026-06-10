"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { mockVenues, mockCategories } from "@/lib/mockup/data";
import { VenueFilterBar } from "./venue-filter-bar";
import { VenueList } from "./venue-list";
import Wrapper from "../wrapper";

const VenueMap = dynamic(
    () => import("./venue-map").then((m) => ({ default: m.VenueMap })),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-full bg-muted/50 rounded-2xl flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Loading map…</p>
            </div>
        ),
    }
);

export function VenuesPageClient() {
    const searchParams = useSearchParams();
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const q = searchParams.get("q") ?? "";
    const city = searchParams.get("city") ?? "";
    const categorySlug = searchParams.get("category") ?? "";
    const capacity = searchParams.get("capacity") ?? "";

    const categoryName = categorySlug
        ? (mockCategories.find((c) => c.slug === categorySlug)?.name ?? "")
        : "";

    const filtered = useMemo(() => {
        return mockVenues.filter((v) => {
            if (q && !v.name.toLowerCase().includes(q.toLowerCase())) return false;
            if (city && v.city.toLowerCase() !== city.toLowerCase()) return false;
            if (categoryName && v.category !== categoryName) return false;
            if (capacity && v.capacity < parseInt(capacity)) return false;
            return true;
        });
    }, [q, city, categoryName, capacity]);

    return (
        <div className="mt-16 h-[calc(100svh-64px)] flex flex-col">
            {/* Filter bar */}
            <VenueFilterBar resultCount={filtered.length} />

            {/* Split view — constrained by Wrapper, not full-bleed */}
            <div className="flex-1 min-h-0">
                <Wrapper className="h-full flex gap-4 py-4">
                    {/* Venue list — left, scrollable */}
                    <VenueList
                        venues={filtered}
                        hoveredId={hoveredId}
                        onHover={setHoveredId}
                    />

                    {/* Map — right, fills remaining width */}
                    <div className="flex-1 min-w-0 flex flex-col rounded-2xl overflow-hidden border border-border">
                        <VenueMap
                            venues={filtered}
                            hoveredId={hoveredId}
                            onHover={setHoveredId}
                        />
                    </div>
                </Wrapper>
            </div>
        </div>
    );
}
