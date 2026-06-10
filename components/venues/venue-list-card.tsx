"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FavouriteIcon,
  HonourStarIcon,
  Location01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { MockVenue } from "@/lib/mockup/data";

interface VenueListCardProps {
  venue: MockVenue;
  isHovered: boolean;
  onHover: (id: string | null) => void;
}

export function VenueListCard({ venue, isHovered, onHover }: VenueListCardProps) {
  const [saved, setSaved] = useState(false);

  return (
    <Link
      href={`/venues/${venue.slug}`}
      onMouseEnter={() => onHover(venue.id)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "group flex gap-4 p-3 rounded-xl border transition-all duration-150",
        isHovered
          ? "border-primary/50 bg-primary/5 shadow-sm"
          : "border-border hover:shadow-sm bg-card"
      )}
    >
      {/* Thumbnail */}
      <div className="relative w-28 shrink-0 rounded-lg overflow-hidden bg-muted aspect-[4/3]">
        <Image
          src={venue.thumbnail_url}
          alt={venue.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="112px"
        />

        {/* Save button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setSaved((v) => !v);
          }}
          className="absolute top-1.5 right-1.5 size-6 flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm shadow-sm transition-all hover:scale-110 active:scale-95"
          aria-label={saved ? "Unsave venue" : "Save venue"}
        >
          <HugeiconsIcon
            icon={FavouriteIcon}
            size={12}
            className={cn(
              "transition-colors",
              saved ? "text-red-500 fill-red-500" : "text-foreground"
            )}
          />
        </button>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Badge
              variant="secondary"
              className="text-[10px] font-medium mb-1.5 px-1.5 py-0"
            >
              {venue.category}
            </Badge>
            <p className="font-semibold text-sm leading-tight line-clamp-1 group-hover:underline underline-offset-2">
              {venue.name}
            </p>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <HugeiconsIcon
              icon={HonourStarIcon}
              size={11}
              className="fill-foreground text-foreground"
            />
            <span className="text-xs font-semibold">{venue.rating}</span>
            <span className="text-xs text-muted-foreground ml-0.5">
              ({venue.reviews})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-muted-foreground mt-1.5">
          <HugeiconsIcon icon={Location01Icon} size={11} />
          <span className="text-xs">
            {venue.city}, {venue.country}
          </span>
        </div>

        <div className="flex items-center gap-1 text-muted-foreground mt-1">
          <HugeiconsIcon icon={UserGroupIcon} size={11} />
          <span className="text-xs">Up to {venue.capacity} guests</span>
        </div>

        <p className="text-sm mt-2.5">
          <span className="font-semibold">
            {venue.currency} {venue.price_per_hour.toLocaleString()}
          </span>
          <span className="text-muted-foreground text-xs"> / hr</span>
        </p>
      </div>
    </Link>
  );
}
