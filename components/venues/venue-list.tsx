"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import type { MockVenue } from "@/lib/mockup/data";
import { VenueListCard } from "./venue-list-card";

interface VenueListProps {
  venues: MockVenue[];
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}

export function VenueList({ venues, hoveredId, onHover }: VenueListProps) {
  return (
    <div className="w-[52%] h-full overflow-y-auto shrink-0">
      {venues.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
          <div className="size-12 rounded-full bg-muted flex items-center justify-center">
            <HugeiconsIcon icon={Search01Icon} size={20} className="text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-sm">No venues found</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Try adjusting your filters or search term.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 space-y-3">
          {venues.map((venue) => (
            <VenueListCard
              key={venue.id}
              venue={venue}
              isHovered={hoveredId === venue.id}
              onHover={onHover}
            />
          ))}
        </div>
      )}
    </div>
  );
}
