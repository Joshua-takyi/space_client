"use client";

import { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { AmenityResponse } from "@/types";

const VISIBLE_COUNT = 10;

interface VenueAmenitiesProps {
    amenities: AmenityResponse[];
}

function AmenityItem({ amenity }: { amenity: AmenityResponse }) {
    return (
        <div className="flex items-center gap-2.5 text-sm">
            {amenity.image_url ? (
                <div className="relative size-5 shrink-0">
                    <Image
                        src={amenity.image_url}
                        alt={amenity.label}
                        fill
                        className="object-contain"
                        sizes="20px"
                    />
                </div>
            ) : (
                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={17} className="text-primary shrink-0" />
            )}
            <span>{amenity.label}</span>
        </div>
    );
}

export function VenueAmenities({ amenities }: VenueAmenitiesProps) {
    const [showAll, setShowAll] = useState(false);

    if (!amenities?.length) return null;

    const visible = amenities.slice(0, VISIBLE_COUNT);
    const hasMore = amenities.length > VISIBLE_COUNT;

    return (
        <>
            <section>
                <h2 className="text-xl font-semibold mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4">
                    {visible.map((a) => (
                        <AmenityItem key={a.id} amenity={a} />
                    ))}
                </div>

                {hasMore && (
                    <button
                        onClick={() => setShowAll(true)}
                        className="mt-5 text-sm font-medium underline underline-offset-2 hover:text-primary transition-colors"
                    >
                        Show all {amenities.length} amenities
                    </button>
                )}
            </section>

            <Dialog open={showAll} onOpenChange={setShowAll}>
                <DialogContent className="max-w-lg">
                    <DialogTitle className="text-lg font-semibold">
                        All amenities ({amenities.length})
                    </DialogTitle>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
                        {amenities.map((a) => (
                            <AmenityItem key={a.id} amenity={a} />
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
