"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Calendar01Icon,
    Clock01Icon,
    UserGroupIcon,
    Logout01Icon,
    Add01Icon,
    MinusSignIcon,
    Location01Icon,
    Tag01Icon,
    CheckmarkCircle01Icon,
    InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useCreateBooking } from "@/hooks/use-bookings";
import { useInitializePayment } from "@/hooks/use-payments";
import { cn } from "@/lib/utils";
import type { VenueResponse } from "@/types";

const EVENT_TYPES = [
    "Wedding & Reception",
    "Birthday Party",
    "Corporate Meeting",
    "Conference & Seminar",
    "Product Launch",
    "Team Building",
    "Concert & Live Show",
    "Photo & Film Shoot",
    "Baby Shower",
    "Graduation Celebration",
    "Networking Event",
    "Workshop & Training",
];

interface BookingDialogProps {
    venue: VenueResponse;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

type Step = "form" | "confirm";

interface FormData {
    startTime: string;
    endTime: string;
    eventType: string;
    guests: number;
    note: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function calcDuration(start: string, end: string): number | null {
    if (!start || !end) return null;
    const diff = (new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60);
    return diff > 0 ? diff : null;
}

function formatDuration(hours: number): string {
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    if (hours % 24 === 0) return `${hours / 24} day${hours / 24 > 1 ? "s" : ""}`;
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function calcTotal(venue: VenueResponse, hours: number): { line: string; total: string } | null {
    if (!hours) return null;
    if (venue.price_per_hour) {
        const total = venue.price_per_hour * hours;
        return {
            line: `${venue.currency} ${venue.price_per_hour.toLocaleString()} × ${formatDuration(hours)}`,
            total: `${venue.currency} ${total.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        };
    }
    if (venue.price_per_day && hours >= 1) {
        const days = Math.ceil(hours / 24);
        const total = venue.price_per_day * days;
        return {
            line: `${venue.currency} ${venue.price_per_day.toLocaleString()} × ${days} day${days > 1 ? "s" : ""}`,
            total: `${venue.currency} ${total.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        };
    }
    return null;
}

function fmt(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// ── Venue header (shared across steps) ────────────────────────────────────────

function VenueHeader({ venue, step }: { venue: VenueResponse; step: Step }) {
    return (
        <div className="flex items-center gap-3 px-5 py-4 border-b">
            {venue.thumbnail_url ? (
                <Image src={venue.thumbnail_url} alt={venue.name} width={48} height={48} className="size-12 rounded-xl object-cover shrink-0" />
            ) : (
                <div className="size-12 rounded-xl bg-muted shrink-0" />
            )}
            <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm leading-tight truncate">{venue.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                    <HugeiconsIcon icon={Location01Icon} size={11} />
                    {[venue.city, venue.country].filter(Boolean).join(", ")}
                </p>
            </div>
            {/* Step pills */}
            <div className="flex items-center gap-1.5 shrink-0">
                <StepPill n={1} label="Details" active={step === "form"} done={step === "confirm"} />
                <div className="w-4 h-px bg-border" />
                <StepPill n={2} label="Review" active={step === "confirm"} done={false} />
            </div>
        </div>
    );
}

function StepPill({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
    return (
        <div className={cn("flex items-center gap-1.5 text-xs font-medium transition-colors", active ? "text-foreground" : "text-muted-foreground")}>
            <span
                className={cn(
                    "size-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors",
                    done ? "bg-primary text-primary-foreground" : active ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                )}
            >
                {done ? <HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} /> : n}
            </span>
            <span className="hidden sm:inline">{label}</span>
        </div>
    );
}

// ── Guest stepper ──────────────────────────────────────────────────────────────

function GuestStepper({ value, onChange, max }: { value: number; onChange: (v: number) => void; max?: number }) {
    return (
        <div className="flex items-center gap-3">
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => onChange(Math.max(1, value - 1))}
                disabled={value <= 1}
            >
                <HugeiconsIcon icon={MinusSignIcon} size={14} />
            </Button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => onChange(Math.min(max ?? 999, value + 1))}
                disabled={max !== undefined && value >= max}
            >
                <HugeiconsIcon icon={Add01Icon} size={14} />
            </Button>
            {max && <span className="text-xs text-muted-foreground">of {max} max</span>}
        </div>
    );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function BookingDialog({ venue, open, onOpenChange }: BookingDialogProps) {
    const { mutate: createBooking, isPending } = useCreateBooking();
    const { mutate: initPayment, isPending: isPaymentPending } = useInitializePayment();

    const [step, setStep] = useState<Step>("form");
    const [formData, setFormData] = useState<FormData>({
        startTime: "",
        endTime: "",
        eventType: "",
        guests: 1,
        note: "",
    });

    const hours = calcDuration(formData.startTime, formData.endTime);
    const pricing = hours ? calcTotal(venue, hours) : null;
    const minDateTime = new Date().toISOString().slice(0, 16);

    function handleFormSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!formData.startTime || !formData.endTime) {
            toast.error("Please select start and end times.");
            return;
        }
        if (new Date(formData.endTime) <= new Date(formData.startTime)) {
            toast.error("End time must be after start time.");
            return;
        }
        setStep("confirm");
    }

    function handleReset() {
        setStep("form");
        setFormData({ startTime: "", endTime: "", eventType: "", guests: 1, note: "" });
        onOpenChange(false);
    }

    function doBooking(afterCreate: (id: string) => void) {
        const { startTime, endTime, eventType, guests, note } = formData;
        createBooking(
            {
                venue_id: venue.id,
                event_type: eventType || undefined,
                start_time: new Date(startTime).toISOString(),
                end_time: new Date(endTime).toISOString(),
                guests: guests > 0 ? guests : undefined,
                note: note || undefined,
            },
            {
                onSuccess: (booking) => afterCreate(booking.id),
                onError: (err) => toast.error(err.message),
            },
        );
    }

    function handlePayNow() {
        doBooking((bookingId) => {
            initPayment(
                {
                    booking_id: bookingId,
                    callback_url: typeof window !== "undefined" ? `${window.location.origin}/bookings` : undefined,
                },
                {
                    onSuccess: (res) => {
                        window.location.href = res.authorization_url;
                    },
                    onError: () => toast.error("Failed to initialize payment. Try again."),
                },
            );
        });
    }

    // ── Confirm step ─────────────────────────────────────────────────────────

    if (step === "confirm") {
        const { startTime, endTime, eventType, guests } = formData;
        return (
            <Dialog open={open} onOpenChange={() => setStep("form")}>
                <DialogHeader className="sr-only">
                    <DialogTitle>Confirm Booking</DialogTitle>
                    <DialogDescription>Confirm your booking details</DialogDescription>
                </DialogHeader>
                <DialogContent className="sm:max-w-[420px] gap-0 p-0 overflow-hidden" showCloseButton={false}>
                    <VenueHeader venue={venue} step="confirm" />

                    <div className="px-5 py-5 space-y-4">
                        {/* Date / time block */}
                        <div className="rounded-2xl border divide-y">
                            <div className="flex items-center gap-3 px-4 py-3">
                                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                    <HugeiconsIcon icon={Logout01Icon} size={15} className="text-primary -scale-x-100" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Check-in</p>
                                    <p className="text-sm font-semibold">{fmt(startTime)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 px-4 py-3">
                                <div className="size-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                    <HugeiconsIcon icon={Logout01Icon} size={15} className="text-muted-foreground" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Check-out</p>
                                    <p className="text-sm font-semibold">{fmt(endTime)}</p>
                                </div>
                            </div>
                            {hours && (
                                <div className="flex items-center justify-between px-4 py-2.5 bg-muted/30">
                                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                                        <HugeiconsIcon icon={Clock01Icon} size={12} />
                                        Duration
                                    </span>
                                    <Badge variant="secondary" className="text-xs">
                                        {formatDuration(hours)}
                                    </Badge>
                                </div>
                            )}
                        </div>

                        {/* Details row */}
                        <div className="flex flex-wrap gap-2">
                            {eventType && (
                                <div className="flex items-center gap-1.5 text-xs bg-muted rounded-full px-3 py-1.5">
                                    <HugeiconsIcon icon={Tag01Icon} size={12} className="text-muted-foreground" />
                                    {eventType}
                                </div>
                            )}
                            <div className="flex items-center gap-1.5 text-xs bg-muted rounded-full px-3 py-1.5">
                                <HugeiconsIcon icon={UserGroupIcon} size={12} className="text-muted-foreground" />
                                {guests} guest{guests !== 1 ? "s" : ""}
                            </div>
                        </div>

                        {/* Price breakdown */}
                        {pricing ? (
                            <div className="rounded-2xl border bg-muted/20 overflow-hidden">
                                <div className="flex items-center justify-between px-4 py-3">
                                    <span className="text-sm text-muted-foreground">{pricing.line}</span>
                                    <span className="text-sm font-semibold">{pricing.total}</span>
                                </div>
                                <div className="flex items-center justify-between px-4 py-3 border-t bg-background">
                                    <span className="text-sm font-semibold">Total</span>
                                    <span className="text-base font-bold text-primary">{pricing.total}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                <p className="text-sm text-muted-foreground text-center">Contact host for pricing</p>
                            </div>
                        )}

                        {/* Refund notice */}
                        <div className="flex gap-2.5 rounded-xl bg-blue-500/5 border border-blue-500/15 px-3.5 py-3 text-xs text-muted-foreground leading-relaxed">
                            <HugeiconsIcon icon={InformationCircleIcon} size={14} className="text-blue-500 shrink-0 mt-0.5" />
                            Payment is required to send your request. If the host declines, you&apos;ll receive a full refund.
                        </div>
                    </div>

                    <div className="px-5 pb-5 flex gap-2">
                        <Button variant="outline" className="flex-1" onClick={() => setStep("form")} disabled={isPending || isPaymentPending}>
                            ← Back
                        </Button>
                        <Button className="flex-2" onClick={handlePayNow} disabled={isPending || isPaymentPending}>
                            {isPending ? "Creating…" : isPaymentPending ? "Redirecting…" : "Pay & Send Request"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    // ── Form step ────────────────────────────────────────────────────────────

    return (
        <Dialog open={open} onOpenChange={handleReset}>
            <DialogHeader className="sr-only">
                <DialogTitle>Create Booking</DialogTitle>
                <DialogDescription>Create your booking</DialogDescription>
            </DialogHeader>
            <DialogContent className="sm:max-w-[480px] gap-0 p-0 overflow-hidden">
                <VenueHeader venue={venue} step="form" />

                <form onSubmit={handleFormSubmit}>
                    <div className="px-5 py-5 space-y-5 max-h-[60vh] overflow-y-auto no-scrollbar">
                        {/* Date / time */}
                        <fieldset className="space-y-2">
                            <legend className="text-sm font-semibold flex items-center gap-1.5 mb-3">
                                <HugeiconsIcon icon={Calendar01Icon} size={15} className="text-muted-foreground" />
                                When
                            </legend>
                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="start_time" className="text-xs text-muted-foreground">
                                        Check-in
                                    </Label>
                                    <Input
                                        id="start_time"
                                        type="datetime-local"
                                        min={minDateTime}
                                        value={formData.startTime}
                                        onChange={(e) => setFormData((d) => ({ ...d, startTime: e.target.value }))}
                                        required
                                        className="text-sm"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="end_time" className="text-xs text-muted-foreground">
                                        Check-out
                                    </Label>
                                    <Input
                                        id="end_time"
                                        type="datetime-local"
                                        min={formData.startTime || minDateTime}
                                        value={formData.endTime}
                                        onChange={(e) => setFormData((d) => ({ ...d, endTime: e.target.value }))}
                                        required
                                        className="text-sm"
                                    />
                                </div>
                            </div>

                            {/* Duration + price pill */}
                            {hours && (
                                <div className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-2.5 text-sm">
                                    <span className="text-muted-foreground flex items-center gap-1.5">
                                        <HugeiconsIcon icon={Clock01Icon} size={13} />
                                        {formatDuration(hours)}
                                    </span>
                                    {pricing && <span className="font-semibold">{pricing.total}</span>}
                                </div>
                            )}
                        </fieldset>

                        <Separator />

                        {/* Guests */}
                        <div className="space-y-3">
                            <Label className="text-sm font-semibold flex items-center gap-1.5">
                                <HugeiconsIcon icon={UserGroupIcon} size={15} className="text-muted-foreground" />
                                Guests
                            </Label>
                            <GuestStepper value={formData.guests} onChange={(v) => setFormData((d) => ({ ...d, guests: v }))} max={venue.capacity} />
                        </div>

                        <Separator />

                        {/* Event type */}
                        <div className="space-y-3">
                            <Label className="text-sm font-semibold flex items-center gap-1.5">
                                <HugeiconsIcon icon={Tag01Icon} size={15} className="text-muted-foreground" />
                                Event type
                                <span className="text-xs text-muted-foreground font-normal ml-1">optional</span>
                            </Label>
                            <Select value={formData.eventType} onValueChange={(v) => setFormData((d) => ({ ...d, eventType: v }))}>
                                <SelectTrigger className="text-sm">
                                    <SelectValue placeholder="What's the occasion?" />
                                </SelectTrigger>
                                <SelectContent>
                                    {EVENT_TYPES.map((t) => (
                                        <SelectItem key={t} value={t}>
                                            {t}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Separator />

                        {/* Message */}
                        <div className="space-y-3">
                            <Label htmlFor="note" className="text-sm font-semibold flex items-center gap-1.5">
                                <HugeiconsIcon icon={Calendar01Icon} size={15} className="text-muted-foreground" />
                                Message to host
                                <span className="text-xs text-muted-foreground font-normal ml-1">optional</span>
                            </Label>
                            <Textarea
                                id="note"
                                placeholder="Special requirements, questions, or anything the host should know…"
                                value={formData.note}
                                onChange={(e) => setFormData((d) => ({ ...d, note: e.target.value }))}
                                rows={3}
                                maxLength={500}
                                className="resize-none text-sm"
                            />
                            {formData.note.length > 0 && <p className="text-right text-xs text-muted-foreground">{formData.note.length}/500</p>}
                        </div>
                    </div>

                    <div className="border-t px-5 py-4 flex items-center justify-between gap-3">
                        {pricing ? (
                            <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Estimated total</p>
                                <p className="text-base font-bold leading-tight">{pricing.total}</p>
                            </div>
                        ) : (
                            <div />
                        )}
                        <Button type="submit" className="shrink-0">
                            Review Booking →
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
