"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Add01Icon } from "@hugeicons/core-free-icons";
import type { Coords } from "./location-picker";

const LocationPicker = dynamic(() => import("./location-picker").then((m) => m.LocationPicker), {
    ssr: false,
    loading: () => <div className="h-[280px] rounded-xl border bg-muted/40 animate-pulse" />,
});

import { updateVenueSchema, type UpdateVenueFormValues } from "@/lib/validators/venue";
import { useUpdateVenue } from "@/hooks/use-venues";
import type { CategoryResponse, VenueResponse, UpdateVenueRequest, ContactPreference } from "@/types";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface UpdateVenueFormProps {
    venue: VenueResponse;
    categories: CategoryResponse[];
}

const CURRENCIES = ["USD", "EUR", "GBP", "GHS", "NGN", "KES", "ZAR"] as const;

const CANCELLATION_POLICIES = [
    { value: "flexible", label: "Flexible", description: "Free cancellation up to 24 hours before" },
    { value: "moderate", label: "Moderate", description: "Free cancellation up to 5 days before" },
    { value: "strict", label: "Strict", description: "50% refund up to 1 week before" },
    { value: "non_refundable", label: "Non-refundable", description: "No refund after booking" },
] as const;

const CONTACT_OPTIONS = [
    { value: "phone", label: "Phone call", sub: "Show your phone number" },
    { value: "email", label: "Email", sub: "Show your email address" },
    { value: "whatsapp", label: "WhatsApp", sub: "Link to WhatsApp" },
] as const;

function buildUpdatePayload(values: UpdateVenueFormValues): UpdateVenueRequest {
    return {
        name: values.name,
        category_id: values.category_id || undefined,
        description: values.description || undefined,
        capacity: values.capacity,
        price_per_hour: values.price_per_hour,
        price_per_day: values.price_per_day,
        currency: values.currency,
        address: values.address,
        city: values.city,
        state: values.state || undefined,
        country: values.country,
        latitude: values.latitude,
        longitude: values.longitude,
        contact_phone: values.contact_phone || undefined,
        contact_email: values.contact_email || undefined,
        whatsapp_number: values.whatsapp_number || undefined,
        contact_preference: values.contact_preference as ContactPreference,
        additional_rules: values.additional_rules,
        cancellation_policy: values.cancellation_policy,
    };
}

export function UpdateVenueForm({ venue, categories }: UpdateVenueFormProps) {
    const router = useRouter();
    const { mutate: update, isPending, error } = useUpdateVenue();

    const form = useForm<UpdateVenueFormValues>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(updateVenueSchema) as any,
        defaultValues: {
            name: venue.name,
            category_id: venue.category_id ?? "",
            description: venue.description ?? "",
            capacity: venue.capacity,
            price_per_hour: venue.price_per_hour,
            price_per_day: venue.price_per_day,
            currency: venue.currency ?? "USD",
            address: venue.address,
            city: venue.city,
            state: venue.state ?? "",
            country: venue.country,
            latitude: venue.latitude,
            longitude: venue.longitude,
            contact_phone: venue.contact_phone ?? "",
            contact_email: venue.contact_email ?? "",
            whatsapp_number: venue.whatsapp_number ?? "",
            contact_preference: venue.contact_preference,
            additional_rules: venue.additional_rules ?? [],
            cancellation_policy: (venue.cancellation_policy as UpdateVenueFormValues["cancellation_policy"]) ?? undefined,
        },
    });

    const description = form.watch("description") ?? "";

    function onSubmit(values: UpdateVenueFormValues) {
        const payload = buildUpdatePayload(values);
        update(
            { id: venue.id, data: payload },
            {
                onSuccess: () => {
                    toast.success("Venue updated successfully!");
                    router.push("/host/venues");
                },
                onError: (err: Error) => {
                    toast.error(err.message ?? "Something went wrong. Please try again.");
                },
            }
        );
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
                                    Description{" "}
                                    <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                                </FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Tell guests what makes your venue special…"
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

                {/* ── Section 2: Capacity & Pricing ── */}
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

                {/* ── Section 3: Location ── */}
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
                                        State / region{" "}
                                        <span className="text-muted-foreground font-normal text-xs">(optional)</span>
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
                            Pin on map{" "}
                            <span className="text-muted-foreground font-normal text-xs">(optional)</span>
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

                {/* ── Section 4: Contact ── */}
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
                                                    field.value === opt.value
                                                        ? "border-primary bg-primary/5"
                                                        : "border-border hover:bg-muted/50"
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

                {/* ── Section 5: Rules & policies ── */}
                <Section
                    title="Rules & policies"
                    description="Add individual house rules guests must follow. Select how you handle cancellations."
                >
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
                                                    placeholder="e.g. No smoking indoors"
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

                {error && (
                    <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                        <p className="text-sm text-destructive">{(error as Error).message}</p>
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-2 pb-10">
                    <Button type="button" variant="outline" onClick={() => router.push("/host/venues")} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isPending} className="min-w-36">
                        {isPending ? "Saving…" : "Save changes"}
                    </Button>
                </div>
            </form>
        </Form>
    );
}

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
