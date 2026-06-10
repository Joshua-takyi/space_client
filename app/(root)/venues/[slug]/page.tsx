import { notFound } from "next/navigation";
import serverApi from "@/lib/api/server";
import { ServerApiError } from "@/lib/api/server";
import type { VenueResponse } from "@/types";
import { VenueGallery } from "@/components/venue/venue-gallery";
import { VenueAmenities } from "@/components/venue/venue-amenities";
import { VenueBookingCard } from "@/components/venue/venue-booking-card";
import { VenueMapWrapper } from "@/components/venue/venue-map-wrapper";
import { VenueActions } from "@/components/venue/venue-actions";
import { ReviewsSection } from "@/components/venue/reviews-section";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params;
    try {
        const venue = await serverApi.get<VenueResponse>(`/api/v1/venues/slug/${slug}`);
        return { title: `${venue.name} — SpaceBook`, description: venue.description };
    } catch {
        return { title: "Venue — SpaceBook" };
    }
}

export default async function VenuePage({ params }: PageProps) {
    const { slug } = await params;

    let venue: VenueResponse;
    try {
        venue = await serverApi.get<VenueResponse>(`/api/v1/venues/slug/${slug}`);
    } catch (err) {
        if (err instanceof ServerApiError && err.status === 404) notFound();
        throw err;
    }

    const fullAddress = [venue.address, venue.city, venue.state, venue.country].filter(Boolean).join(", ");

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* ── Gallery ───────────────────────────────────────── */}
            <VenueGallery thumbnail_url={venue.thumbnail_url} image_urls={venue.image_urls} name={venue.name} />

            {/* ── Title & meta ──────────────────────────────────── */}
            <div className="mt-6 pb-6 border-b">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2 flex-1 min-w-0">
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">{venue.name}</h1>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span>{[venue.city, venue.country].filter(Boolean).join(", ")}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 mt-1">
                        <VenueActions venueId={venue.id} venueName={venue.name} />
                        <Badge variant={venue.is_active ? "default" : "secondary"} className="capitalize">
                            {venue.status}
                        </Badge>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted-foreground">
                    {venue.capacity && (
                        <span>
                            👥 Up to <strong className="text-foreground">{venue.capacity}</strong> guests
                        </span>
                    )}
                    {venue.booking_count > 0 && (
                        <span>
                            📅 <strong className="text-foreground">{venue.booking_count}</strong> bookings
                        </span>
                    )}
                    {venue.price_per_hour && (
                        <span>
                            💰 From{" "}
                            <strong className="text-foreground">
                                {venue.currency} {venue.price_per_hour.toLocaleString()}
                            </strong>{" "}
                            / hr
                        </span>
                    )}
                </div>
            </div>

            {/* ── Two-column body ───────────────────────────────── */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12 items-start">
                {/* Left column */}
                <div className="space-y-10 min-w-0">
                    {/* About this space */}
                    {venue.description && (
                        <>
                            <section>
                                <h2 className="text-xl font-semibold mb-3">About this space</h2>
                                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{venue.description}</p>
                            </section>
                            <Separator />
                        </>
                    )}

                    {/* Amenities */}
                    {venue.amenities?.length > 0 && (
                        <>
                            <VenueAmenities amenities={venue.amenities} />
                            <Separator />
                        </>
                    )}

                    {/* Location & Map */}
                    <section>
                        <h2 className="text-xl font-semibold mb-1">Location</h2>
                        <p className="text-sm text-muted-foreground mb-4 flex items-center gap-1.5">📍 {fullAddress}</p>

                        {venue.latitude && venue.longitude ? (
                            <div className="h-[340px] rounded-2xl overflow-hidden border">
                                <VenueMapWrapper lat={venue.latitude} lng={venue.longitude} name={venue.name} address={fullAddress} />
                            </div>
                        ) : (
                            <div className="h-[160px] rounded-2xl bg-muted flex items-center justify-center">
                                <p className="text-sm text-muted-foreground">Exact location shared after booking</p>
                            </div>
                        )}
                    </section>

                    <Separator />

                    {/* Reviews */}
                    <ReviewsSection venueId={venue.id} />

                    <Separator />

                    {/* About Host */}
                    <section>
                        <h2 className="text-xl font-semibold mb-5">About the host</h2>
                        <div className="flex items-start gap-4">
                            <div className="size-16 rounded-full bg-muted flex items-center justify-center shrink-0 text-xl font-semibold text-muted-foreground">
                                {venue.host_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-semibold">{venue.host_name}</p>
                                <p className="text-sm text-muted-foreground">Host since 2022</p>
                                <div className="flex flex-wrap gap-5 mt-3 text-sm">
                                    <span>
                                        <strong>97%</strong> <span className="text-muted-foreground">response rate</span>
                                    </span>
                                    <span>
                                        <strong>&lt; 1 hr</strong> <span className="text-muted-foreground">response time</span>
                                    </span>
                                    <span>
                                        <strong>{venue.booking_count}</strong> <span className="text-muted-foreground">bookings hosted</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-prose">
                            Hi! I&apos;m {venue.host_name}. I&apos;ve been hosting events and providing premium spaces for memorable occasions.
                            I&apos;m committed to making your event a success and respond quickly to all inquiries. Feel free to reach out with any
                            questions!
                        </p>
                    </section>

                    <Separator />

                    {/* Things to know */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4">Things to know</h2>
                        <ul className="space-y-2">
                            {(venue.additional_rules?.length ? venue.additional_rules : THINGS_TO_KNOW).map((rule) => (
                                <li key={rule} className="text-sm text-muted-foreground">
                                    {rule}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <Separator />

                    {/* Cancellation policy */}
                    <section>
                        <h2 className="text-xl font-semibold mb-3">Cancellation policy</h2>
                        <div className="space-y-1.5">
                            <p className="font-medium">Free cancellation before 48 hours</p>
                            <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
                                {venue.cancellation_policy ??
                                    "Cancel at least 48 hours before your booking start time to receive a full refund. Cancellations made within 48 hours are non-refundable. No-shows will be charged the full amount."}
                            </p>
                        </div>
                    </section>
                </div>

                {/* Right column — sticky booking card */}
                <VenueBookingCard venue={venue} />
            </div>
        </main>
    );
}

const THINGS_TO_KNOW = [
    "Check-in is after 2:00 PM and checkout is before 12:00 PM.",
    "Smoking is not permitted anywhere on the property.",
    "Pets are not allowed inside the venue.",
    "Events require prior approval from the host.",
    "Quiet hours are observed after 10:00 PM.",
    "The venue must be left in the same condition as found.",
];
