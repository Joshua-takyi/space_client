"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    StarIcon,
    BubbleChatIcon,
    CallIcon,
    Mail01Icon,
    UserGroupIcon,
    Calendar01Icon,
    Clock01Icon,
    FlashIcon,
    CheckmarkBadge02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/auth-store";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { BookingDialog } from "./booking-dialog";
import { cn } from "@/lib/utils";
import type { VenueResponse } from "@/types";

interface VenueBookingCardProps {
    venue: VenueResponse;
}

function hostGradient(name: string): string {
    const gradients = [
        "from-violet-500 to-purple-600",
        "from-blue-500 to-cyan-500",
        "from-emerald-500 to-teal-600",
        "from-rose-500 to-pink-600",
        "from-amber-500 to-orange-500",
        "from-indigo-500 to-blue-600",
    ];
    return gradients[name.charCodeAt(0) % gradients.length];
}

function TrustStat({
    icon,
    value,
    label,
    iconClass,
}: {
    icon: Parameters<typeof HugeiconsIcon>[0]["icon"];
    value: string;
    label: string;
    iconClass?: string;
}) {
    return (
        <div className="flex flex-col items-center gap-1 py-1 px-2">
            <HugeiconsIcon icon={icon} size={15} className={cn("text-muted-foreground", iconClass)} />
            <span className="text-sm font-bold leading-none">{value}</span>
            <span className="text-[10px] text-muted-foreground">{label}</span>
        </div>
    );
}

export function VenueBookingCard({ venue }: VenueBookingCardProps) {
    const user = useAuthStore((s) => s.user);
    const [bookingOpen, setBookingOpen] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);

    const whatsappUrl = venue.whatsapp_number
        ? `https://wa.me/${venue.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(
              `Hi, I'm interested in booking ${venue.name}. Could you share more details?`
          )}`
        : null;

    const hasPricing = venue.price_per_hour || venue.price_per_day;
    const hasContact =
        whatsappUrl ||
        (venue.contact_preference === "phone" && venue.contact_phone) ||
        (venue.contact_preference === "email" && venue.contact_email);

    function handleBookNow() {
        if (!user) setAuthOpen(true);
        else setBookingOpen(true);
    }

    return (
        <>
            <div className="sticky top-18 rounded-3xl border bg-card shadow-sm overflow-hidden">

                {/* ── Pricing ─────────────────────────────────── */}
                <div className="px-5 pt-5 pb-4">
                    {hasPricing ? (
                        <div className="space-y-0.5">
                            {venue.price_per_hour && (
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-3xl font-bold tracking-tight">
                                        {venue.currency} {venue.price_per_hour.toLocaleString()}
                                    </span>
                                    <span className="text-sm text-muted-foreground font-medium">/ hour</span>
                                </div>
                            )}
                            {venue.price_per_day && (
                                <p className={cn(
                                    "font-medium",
                                    venue.price_per_hour
                                        ? "text-sm text-muted-foreground"
                                        : "text-3xl font-bold tracking-tight text-foreground"
                                )}>
                                    {venue.price_per_hour
                                        ? `${venue.currency} ${venue.price_per_day.toLocaleString()} / day`
                                        : <>{venue.currency} {venue.price_per_day.toLocaleString()} <span className="text-sm font-medium text-muted-foreground">/ day</span></>
                                    }
                                </p>
                            )}
                        </div>
                    ) : (
                        <div>
                            <p className="text-xl font-bold">Contact for pricing</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Rate shared upon enquiry</p>
                        </div>
                    )}

                    {venue.capacity && (
                        <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted rounded-full px-3 py-1.5">
                            <HugeiconsIcon icon={UserGroupIcon} size={12} />
                            Up to {venue.capacity} guests
                        </div>
                    )}
                </div>

                {/* ── CTAs ─────────────────────────────────────── */}
                <div className="px-5 pb-4 space-y-2.5">
                    <Button className="w-full h-11 text-base font-semibold" onClick={handleBookNow}>
                        Book Now
                    </Button>

                    {hasContact && (
                        <>
                            <div className="flex items-center gap-2">
                                <Separator className="flex-1" />
                                <span className="text-xs text-muted-foreground">or</span>
                                <Separator className="flex-1" />
                            </div>

                            {whatsappUrl && (
                                <Button variant="outline" className="w-full gap-2 h-10" asChild>
                                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                        <HugeiconsIcon icon={BubbleChatIcon} size={16} />
                                        Chat on WhatsApp
                                    </a>
                                </Button>
                            )}
                            {!whatsappUrl && venue.contact_preference === "phone" && venue.contact_phone && (
                                <Button variant="outline" className="w-full gap-2 h-10" asChild>
                                    <a href={`tel:${venue.contact_phone}`}>
                                        <HugeiconsIcon icon={CallIcon} size={16} />
                                        Call Host
                                    </a>
                                </Button>
                            )}
                            {!whatsappUrl && venue.contact_preference === "email" && venue.contact_email && (
                                <Button variant="outline" className="w-full gap-2 h-10" asChild>
                                    <a href={`mailto:${venue.contact_email}`}>
                                        <HugeiconsIcon icon={Mail01Icon} size={16} />
                                        Email Host
                                    </a>
                                </Button>
                            )}
                        </>
                    )}

                    <p className="text-center text-[11px] text-muted-foreground">
                        You won&apos;t be charged yet
                    </p>
                </div>

                <Separator />

                {/* ── Trust signals ────────────────────────────── */}
                <div className="grid grid-cols-3 divide-x">
                    <TrustStat icon={StarIcon}      value="4.9"  label="Rating"    iconClass="text-amber-400" />
                    <TrustStat icon={Calendar01Icon} value={venue.booking_count > 0 ? String(venue.booking_count) : "New"} label="Bookings" />
                    <TrustStat icon={FlashIcon}      value="< 1hr" label="Response" iconClass="text-emerald-500" />
                </div>

                <Separator />

                {/* ── Host strip ───────────────────────────────── */}
                <div className="px-5 py-4 flex items-center gap-3">
                    <div className={cn(
                        "size-11 rounded-full bg-linear-to-br flex items-center justify-center font-bold text-lg text-white shrink-0",
                        hostGradient(venue.host_name)
                    )}>
                        {venue.host_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                            <p className="text-sm font-semibold leading-none truncate">{venue.host_name}</p>
                            <HugeiconsIcon icon={CheckmarkBadge02Icon} size={14} className="text-primary shrink-0" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Verified Host</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <HugeiconsIcon icon={Clock01Icon} size={12} />
                        Fast reply
                    </div>
                </div>
            </div>

            <BookingDialog venue={venue} open={bookingOpen} onOpenChange={setBookingOpen} />
            <AuthDialog isOpen={authOpen} onOpenChange={setAuthOpen} defaultTab="login" />
        </>
    );
}
