"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Location01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { useAuthStore } from "@/store/auth-store";
import { useIsFavourited, useAddFavourite, useRemoveFavourite } from "@/hooks/use-favourites";
import type { VenueResponse } from "@/types";

interface VenueCardProps {
    venue: VenueResponse;
}

export function VenueCard({ venue }: VenueCardProps) {
    const user = useAuthStore((s) => s.user);
    const [authOpen, setAuthOpen] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);

    const { data: favData } = useIsFavourited(venue.id);
    const isSaved = favData?.is_favourited ?? false;

    const addFav = useAddFavourite();
    const removeFav = useRemoveFavourite();
    const isPending = addFav.isPending || removeFav.isPending;

    function handleSave(e: React.MouseEvent) {
        e.preventDefault();

        if (!user) {
            setAuthOpen(true);
            return;
        }

        if (isSaved) {
            removeFav.mutate(venue.id, {
                onError: () => toast.error("Couldn't remove from favourites"),
            });
        } else {
            addFav.mutate(venue.id, {
                onError: () => toast.error("Couldn't save to favourites"),
            });
        }
    }

    return (
        <>
            <Link href={`/venues/${venue.slug}`}>
                {/* Image container */}
                <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
                    {/* Skeleton overlay — fades out once image loads */}
                    <div className={cn(imgLoaded ? "opacity-0 pointer-events-none" : "opacity-100")} />

                    {venue.thumbnail_url && (
                        <Image
                            src={venue.thumbnail_url}
                            alt={venue.name}
                            fill
                            className="object-cover transition-transform duration-500"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                            onLoad={() => setImgLoaded(true)}
                        />
                    )}

                    {/* Save button */}
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isPending}
                        className="absolute top-3 right-3 z-20 size-8 flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm shadow-sm transition-all hover:scale-110 active:scale-95 disabled:opacity-60 disabled:pointer-events-none"
                        aria-label={isSaved ? "Unsave venue" : "Save venue"}
                    >
                        <HugeiconsIcon
                            icon={FavouriteIcon}
                            size={16}
                            className={cn("transition-colors", isSaved ? "text-red-500 fill-red-500" : "text-foreground")}
                        />
                    </button>
                </div>

                {/* Info */}
                <div className="mt-3 space-y-1.5 px-0.5">
                    {/* Name */}
                    <p className="font-semibold text-sm text-foreground leading-tight line-clamp-1">{venue.name}</p>

                    {/* Location */}
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <HugeiconsIcon icon={Location01Icon} size={12} />
                        <span className="text-xs">{[venue.city, venue.country].filter(Boolean).join(", ")}</span>
                    </div>

                    {/* Bookings count */}
                    {venue.booking_count > 0 && (
                        <p className="text-xs text-muted-foreground">
                            {venue.booking_count} {venue.booking_count === 1 ? "booking" : "bookings"}
                        </p>
                    )}

                    {/* Capacity + price */}
                    <div className="flex items-center justify-between pt-1.5 border-t border-border/60">
                        {venue.capacity ? <p className="text-xs text-muted-foreground">Up to {venue.capacity.toLocaleString()} guests</p> : <span />}
                        {venue.price_per_hour ? (
                            <p className="text-sm">
                                <span className="font-semibold text-foreground">
                                    {venue.currency} {venue.price_per_hour.toLocaleString()}
                                </span>
                                <span className="text-xs text-muted-foreground"> / hr</span>
                            </p>
                        ) : (
                            <p className="text-xs text-muted-foreground">Contact for pricing</p>
                        )}
                    </div>
                </div>
            </Link>

            <AuthDialog isOpen={authOpen} onOpenChange={setAuthOpen} defaultTab="login" />
        </>
    );
}
