"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ImageUploadIcon, VideoIcon, Cancel01Icon, Add01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { Coords } from "./location-picker";

// Leaflet uses `window` — must be loaded client-side only
const LocationPicker = dynamic(() => import("./location-picker").then((m) => m.LocationPicker), {
    ssr: false,
    loading: () => <div className="h-[280px] rounded-xl border bg-muted/40 animate-pulse" />,
});

import { createVenueSchema, type CreateVenueFormValues } from "@/lib/validators/venue";
import { useCreateVenue } from "@/hooks/use-venues";
import type { CategoryResponse, AmenityResponse } from "@/types";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface CreateVenueFormProps {
    categories: CategoryResponse[];
    amenities: AmenityResponse[];
}

const CURRENCIES = ["USD", "EUR", "GBP", "GHS", "NGN", "KES", "ZAR"] as const;

const CANCELLATION_POLICIES = [
    { value: "flexible",      label: "Flexible",      description: "Free cancellation up to 24 hours before" },
    { value: "moderate",      label: "Moderate",      description: "Free cancellation up to 5 days before" },
    { value: "strict",        label: "Strict",        description: "50% refund up to 1 week before" },
    { value: "non_refundable", label: "Non-refundable", description: "No refund after booking" },
] as const;

const CONTACT_OPTIONS = [
    { value: "phone", label: "Phone call", sub: "Show your phone number" },
    { value: "email", label: "Email", sub: "Show your email address" },
    { value: "whatsapp", label: "WhatsApp", sub: "Link to WhatsApp" },
] as const;

const MAX_GALLERY = 10;
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";
const ACCEPTED_VIDEO_TYPES = "video/mp4,video/quicktime";

// ─── Types ───────────────────────────────────────────────────────────────────

interface ImageEntry {
    file: File;
    preview: string;
}

// ─── FormData builder ────────────────────────────────────────────────────────

function buildFormData(values: CreateVenueFormValues, thumbnail: File | null, gallery: ImageEntry[], video: File | null): FormData {
    const fd = new FormData();

    fd.append("name", values.name);
    fd.append("category_id", values.category_id);
    fd.append("address", values.address);
    fd.append("city", values.city);
    fd.append("country", values.country);
    fd.append("contact_preference", values.contact_preference);

    if (values.description) fd.append("description", values.description);
    if (values.currency) fd.append("currency", values.currency);
    if (values.state) fd.append("state", values.state);
    if (values.capacity != null) fd.append("capacity", String(values.capacity));
    if (values.price_per_hour != null) fd.append("price_per_hour", String(values.price_per_hour));
    if (values.price_per_day != null) fd.append("price_per_day", String(values.price_per_day));
    if (values.latitude != null) fd.append("latitude", String(values.latitude));
    if (values.longitude != null) fd.append("longitude", String(values.longitude));
    if (values.contact_phone) fd.append("contact_phone", values.contact_phone);
    if (values.contact_email) fd.append("contact_email", values.contact_email);
    if (values.whatsapp_number) fd.append("whatsapp_number", values.whatsapp_number);
    (values.additional_rules ?? []).forEach((rule) => fd.append("additional_rules", rule));
    if (values.cancellation_policy) fd.append("cancellation_policy", values.cancellation_policy);

    (values.amenity_ids ?? []).forEach((id) => fd.append("amenity_ids", id));

    if (thumbnail) fd.append("thumbnail", thumbnail);
    gallery.forEach(({ file }) => fd.append("images", file));
    if (video) fd.append("video", video);

    return fd;
}

// ─── Main component ──────────────────────────────────────────────────────────

export function CreateVenueForm({ categories, amenities }: CreateVenueFormProps) {
    const router = useRouter();
    const { mutate: create, isPending, error } = useCreateVenue();

    // File state — outside react-hook-form because File objects can't be Zod-serialised
    const [thumbnail, setThumbnail] = useState<File | null>(null);
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
    const [gallery, setGallery] = useState<ImageEntry[]>([]);
    const [video, setVideo] = useState<File | null>(null);

    // Revoke object URLs on unmount to avoid memory leaks
    useEffect(() => {
        return () => {
            if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
            gallery.forEach(({ preview }) => URL.revokeObjectURL(preview));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const form = useForm<CreateVenueFormValues>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(createVenueSchema) as any,
        defaultValues: {
            name: "",
            category_id: "",
            description: "",
            capacity: undefined,
            price_per_hour: undefined,
            price_per_day: undefined,
            currency: "USD",
            address: "",
            city: "",
            state: "",
            country: "",
            latitude: undefined,
            longitude: undefined,
            amenity_ids: [],
            contact_phone: "",
            contact_email: "",
            whatsapp_number: "",
            contact_preference: undefined,
            additional_rules: [],
            cancellation_policy: undefined,
        },
    });

    const description = form.watch("description") ?? "";

    // ── File handlers ──

    function onThumbnailSelect(file: File) {
        if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
        setThumbnail(file);
        setThumbnailPreview(URL.createObjectURL(file));
    }

    function onThumbnailClear() {
        if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
        setThumbnail(null);
        setThumbnailPreview(null);
    }

    function onGalleryAdd(files: FileList) {
        const incoming = Array.from(files).slice(0, MAX_GALLERY - gallery.length);
        const entries: ImageEntry[] = incoming.map((f) => ({ file: f, preview: URL.createObjectURL(f) }));
        setGallery((prev) => [...prev, ...entries]);
    }

    function onGalleryRemove(index: number) {
        setGallery((prev) => {
            URL.revokeObjectURL(prev[index].preview);
            return prev.filter((_, i) => i !== index);
        });
    }

    function onVideoSelect(file: File) {
        setVideo(file);
    }

    function onVideoClear() {
        setVideo(null);
    }

    // ── Submit ──

    function onSubmit(values: CreateVenueFormValues) {
        const fd = buildFormData(values, thumbnail, gallery, video);
        create(fd, {
            onSuccess: (venue) => {
                toast.success("Venue published successfully!");
                router.push(`/venues/${venue.slug}`);
            },
            onError: (err) => {
                toast.error(err.message ?? "Something went wrong. Please try again.");
            },
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                {/* ── Section 1: Venue details ── */}
                <Section title="Venue details" description="The basics guests will see first.">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Venue name <Required />
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="The Grand Hall" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="category_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Category <Required />
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent position="popper">
                                        {categories.length === 0 ? (
                                            <SelectItem value="_none" disabled>
                                                No categories available
                                            </SelectItem>
                                        ) : (
                                            categories.map((c) => (
                                                <SelectItem key={c.id} value={c.id}>
                                                    {c.label}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Description <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                                </FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Tell guests what makes your venue special — layout, atmosphere, what it's great for…"
                                        className="resize-none min-h-[120px]"
                                        maxLength={2000}
                                        {...field}
                                    />
                                </FormControl>
                                <div className="flex justify-between items-center">
                                    <FormMessage />
                                    <span className="text-xs text-muted-foreground ml-auto">{description.length}/2000</span>
                                </div>
                            </FormItem>
                        )}
                    />
                </Section>

                <Separator />

                {/* ── Section 2: Media ── */}
                <Section title="Photos & video" description="High-quality images help your listing stand out. Max 10 photos, 5 MB each.">
                    {/* Thumbnail */}
                    <div className="space-y-1.5">
                        <p className="text-sm font-medium">
                            Thumbnail <span className="text-muted-foreground font-normal text-xs">(shown in search results)</span>
                        </p>
                        <ThumbnailUpload preview={thumbnailPreview} onSelect={onThumbnailSelect} onClear={onThumbnailClear} />
                    </div>

                    {/* Gallery */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">Gallery images</p>
                            <span className="text-xs text-muted-foreground">
                                {gallery.length}/{MAX_GALLERY}
                            </span>
                        </div>
                        <GalleryUpload entries={gallery} onAdd={onGalleryAdd} onRemove={onGalleryRemove} maxReached={gallery.length >= MAX_GALLERY} />
                    </div>

                    {/* Video */}
                    <div className="space-y-1.5">
                        <p className="text-sm font-medium">
                            Video tour <span className="text-muted-foreground font-normal text-xs">(optional, MP4/MOV, max 100 MB — premium)</span>
                        </p>
                        <VideoUpload file={video} onSelect={onVideoSelect} onClear={onVideoClear} />
                    </div>
                </Section>

                <Separator />

                {/* ── Section 3: Capacity & Pricing ── */}
                <Section title="Capacity & pricing" description="All fields are optional — fill in what applies.">
                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="capacity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Max capacity</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            min={1}
                                            placeholder="e.g. 150"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="currency"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Currency</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent position="popper">
                                            {CURRENCIES.map((c) => (
                                                <SelectItem key={c} value={c}>
                                                    {c}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="price_per_hour"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Price / hour</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            placeholder="0.00"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="price_per_day"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Price / day</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            placeholder="0.00"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </Section>

                <Separator />

                {/* ── Section 4: Location ── */}
                <Section title="Location" description="Where guests will find your venue.">
                    <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Street address <Required />
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="123 Main Street" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="city"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        City <Required />
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="Accra" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="state"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        State / region <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="Greater Accra" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Country <Required />
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="Ghana" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="space-y-1.5">
                        <p className="text-sm font-medium">
                            Pin on map <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                        </p>
                        <LocationPicker
                            value={
                                form.watch("latitude") != null && form.watch("longitude") != null
                                    ? { lat: form.watch("latitude") as number, lng: form.watch("longitude") as number }
                                    : null
                            }
                            onChange={(coords: Coords | null) => {
                                form.setValue("latitude", coords?.lat ?? undefined, { shouldValidate: true });
                                form.setValue("longitude", coords?.lng ?? undefined, { shouldValidate: true });
                            }}
                        />
                    </div>
                </Section>

                <Separator />

                {/* ── Section 5: Amenities ── */}
                {amenities.length > 0 && (
                    <>
                        <Section title="Amenities" description="Tap the cards to select everything your venue offers. Select as many as apply.">
                            <FormField
                                control={form.control}
                                name="amenity_ids"
                                render={({ field }) => {
                                    const selected: string[] = field.value ?? [];
                                    return (
                                        <FormItem>
                                            {selected.length > 0 && (
                                                <p className="text-xs font-medium text-primary mb-2">{selected.length} selected</p>
                                            )}
                                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                                {amenities.map((amenity) => {
                                                    const isSelected = selected.includes(amenity.id);
                                                    return (
                                                        <button
                                                            key={amenity.id}
                                                            type="button"
                                                            onClick={() => {
                                                                field.onChange(
                                                                    isSelected
                                                                        ? selected.filter((id) => id !== amenity.id)
                                                                        : [...selected, amenity.id],
                                                                );
                                                            }}
                                                            className={cn(
                                                                "relative flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all",
                                                                isSelected
                                                                    ? "border-primary bg-primary/5 shadow-sm"
                                                                    : "border-border hover:bg-muted/40 hover:border-muted-foreground/30",
                                                            )}
                                                        >
                                                            <AmenityIcon imageUrl={amenity.image_url} label={amenity.label} />

                                                            <span
                                                                className={cn(
                                                                    "text-xs leading-tight line-clamp-2",
                                                                    isSelected ? "font-medium text-primary" : "text-muted-foreground",
                                                                )}
                                                            >
                                                                {amenity.label}
                                                            </span>

                                                            {isSelected && (
                                                                <span className="absolute top-1.5 right-1.5 size-4 rounded-full bg-primary flex items-center justify-center">
                                                                    <HugeiconsIcon
                                                                        icon={Tick02Icon}
                                                                        size={9}
                                                                        strokeWidth={3}
                                                                        className="text-primary-foreground"
                                                                    />
                                                                </span>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />
                        </Section>
                        <Separator />
                    </>
                )}

                {/* ── Section 6: Contact ── */}
                <Section title="Contact" description="Add your contact details — guests can reach you via any of these channels.">
                    <FormField
                        control={form.control}
                        name="contact_preference"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Preferred contact method <Required />
                                </FormLabel>
                                <FormControl>
                                    <RadioGroup
                                        onValueChange={field.onChange}
                                        value={field.value}
                                        className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1"
                                    >
                                        {CONTACT_OPTIONS.map((opt) => (
                                            <label
                                                key={opt.value}
                                                htmlFor={`contact-${opt.value}`}
                                                className={cn(
                                                    "flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                                                    field.value === opt.value ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
                                                )}
                                            >
                                                <RadioGroupItem value={opt.value} id={`contact-${opt.value}`} className="mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium leading-none">{opt.label}</p>
                                                    <p className="text-xs text-muted-foreground mt-1">{opt.sub}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="contact_phone"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone number</FormLabel>
                                    <FormControl>
                                        <Input type="tel" placeholder="+233 20 000 0000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="contact_email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Contact email</FormLabel>
                                    <FormControl>
                                        <Input type="email" placeholder="hello@yourvenue.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="whatsapp_number"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>WhatsApp number</FormLabel>
                                    <FormControl>
                                        <Input type="tel" placeholder="+233 20 000 0000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </Section>

                <Separator />

                {/* ── Section 7: Rules & policies ── */}
                <Section
                    title="Rules & policies"
                    description="Add individual house rules guests must follow. Select how you handle cancellations."
                >
                    {/* Dynamic rules list */}
                    <FormField
                        control={form.control}
                        name="additional_rules"
                        render={({ field }) => {
                            const rules: string[] = field.value ?? [];
                            return (
                                <FormItem>
                                    <FormLabel>
                                        House rules{" "}
                                        <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                                    </FormLabel>
                                    <div className="space-y-2">
                                        {rules.map((rule, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <Input
                                                    value={rule}
                                                    maxLength={500}
                                                    placeholder={`e.g. No smoking indoors`}
                                                    onChange={(e) => {
                                                        const next = [...rules];
                                                        next[idx] = e.target.value;
                                                        field.onChange(next);
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => field.onChange(rules.filter((_, i) => i !== idx))}
                                                    className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                                                    aria-label="Remove rule"
                                                >
                                                    <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => field.onChange([...rules, ""])}
                                            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                                        >
                                            <HugeiconsIcon icon={Add01Icon} size={15} strokeWidth={2} />
                                            Add rule
                                        </button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            );
                        }}
                    />

                    {/* Cancellation policy select */}
                    <FormField
                        control={form.control}
                        name="cancellation_policy"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Cancellation policy{" "}
                                    <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value ?? ""}>
                                    <FormControl>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a policy" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent position="popper">
                                        {CANCELLATION_POLICIES.map((p) => (
                                            <SelectItem key={p.value} value={p.value}>
                                                <span className="font-medium">{p.label}</span>
                                                <span className="ml-2 text-muted-foreground text-xs">{p.description}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </Section>

                {/* ── Global error ── */}
                {error && (
                    <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                        <p className="text-sm text-destructive">{error.message}</p>
                    </div>
                )}

                {/* ── Submit ── */}
                <div className="flex justify-end gap-3 pt-2 pb-10">
                    <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isPending} className="min-w-32">
                        {isPending ? "Publishing…" : "Publish venue"}
                    </Button>
                </div>
            </form>
        </Form>
    );
}

// ─── Upload sub-components ────────────────────────────────────────────────────

function ThumbnailUpload({ preview, onSelect, onClear }: { preview: string | null; onSelect: (file: File) => void; onClear: () => void }) {
    const inputRef = useRef<HTMLInputElement>(null);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) onSelect(file);
        e.target.value = "";
    }

    if (preview) {
        return (
            <div className="relative w-full aspect-video max-w-sm rounded-xl overflow-hidden border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                <button
                    type="button"
                    onClick={onClear}
                    className="absolute top-2 right-2 size-7 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                    aria-label="Remove thumbnail"
                >
                    <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} className="text-white" />
                </button>
            </div>
        );
    }

    return (
        <>
            <input ref={inputRef} type="file" accept={ACCEPTED_IMAGE_TYPES} className="sr-only" onChange={handleChange} />
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex flex-col items-center justify-center w-full aspect-video max-w-sm rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-colors gap-2 text-muted-foreground"
            >
                <HugeiconsIcon icon={ImageUploadIcon} size={28} strokeWidth={1.5} />
                <span className="text-sm font-medium">Click to upload thumbnail</span>
                <span className="text-xs">JPEG, PNG, WebP — max 5 MB</span>
            </button>
        </>
    );
}

function GalleryUpload({
    entries,
    onAdd,
    onRemove,
    maxReached,
}: {
    entries: ImageEntry[];
    onAdd: (files: FileList) => void;
    onRemove: (index: number) => void;
    maxReached: boolean;
}) {
    const inputRef = useRef<HTMLInputElement>(null);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files?.length) onAdd(e.target.files);
        e.target.value = "";
    }

    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {entries.map(({ preview }, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt={`Gallery image ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                        type="button"
                        onClick={() => onRemove(i)}
                        className="absolute top-1 right-1 size-6 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                        aria-label="Remove image"
                    >
                        <HugeiconsIcon icon={Cancel01Icon} size={12} strokeWidth={2} className="text-white" />
                    </button>
                </div>
            ))}

            {!maxReached && (
                <>
                    <input ref={inputRef} type="file" accept={ACCEPTED_IMAGE_TYPES} multiple className="sr-only" onChange={handleChange} />
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground"
                    >
                        <HugeiconsIcon icon={Add01Icon} size={20} strokeWidth={1.75} />
                        <span className="text-[11px]">Add</span>
                    </button>
                </>
            )}
        </div>
    );
}

function VideoUpload({ file, onSelect, onClear }: { file: File | null; onSelect: (file: File) => void; onClear: () => void }) {
    const inputRef = useRef<HTMLInputElement>(null);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0];
        if (f) onSelect(f);
        e.target.value = "";
    }

    if (file) {
        const sizeMB = (file.size / 1024 / 1024).toFixed(1);
        return (
            <div className="flex items-center gap-3 rounded-xl border px-4 py-3">
                <div className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <HugeiconsIcon icon={VideoIcon} size={18} strokeWidth={1.75} className="text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{sizeMB} MB</p>
                </div>
                <button
                    type="button"
                    onClick={onClear}
                    className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Remove video"
                >
                    <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
                </button>
            </div>
        );
    }

    return (
        <>
            <input ref={inputRef} type="file" accept={ACCEPTED_VIDEO_TYPES} className="sr-only" onChange={handleChange} />
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-3 w-full rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-colors px-4 py-4 text-muted-foreground"
            >
                <HugeiconsIcon icon={VideoIcon} size={20} strokeWidth={1.5} />
                <div className="text-left">
                    <p className="text-sm font-medium">Click to upload a video tour</p>
                    <p className="text-xs">MP4 or MOV — max 100 MB</p>
                </div>
            </button>
        </>
    );
}

// ─── Shared layout helpers ────────────────────────────────────────────────────

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <div className="grid md:grid-cols-[220px_1fr] gap-6">
            <div className="shrink-0">
                <h3 className="text-sm font-semibold">{title}</h3>
                {description && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{description}</p>}
            </div>
            <div className="space-y-4">{children}</div>
        </div>
    );
}

function Required() {
    return <span className="text-destructive ml-0.5">*</span>;
}

function AmenityIcon({ imageUrl, label }: { imageUrl?: string; label: string }) {
    const [errored, setErrored] = useState(false);

    if (imageUrl && !errored) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={label} className="size-8 object-contain" onError={() => setErrored(true)} />
        );
    }

    return (
        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-sm font-semibold text-muted-foreground select-none">
            {label.charAt(0).toUpperCase()}
        </div>
    );
}
