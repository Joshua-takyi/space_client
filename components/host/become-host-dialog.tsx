"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useBecomeHost } from "@/hooks/use-bookings";
import {
    becomeHostSchema,
    type BecomeHostFormValues,
    venueTypes,
    venueTypeLabels,
} from "@/lib/validators/host";

type DialogSize = "md" | "xl" | "2xl" | "full";

const sizeClasses: Record<DialogSize, string> = {
    md: "sm:max-w-[520px]",
    xl: "sm:max-w-[700px]",
    "2xl": "sm:max-w-[900px]",
    full: "sm:max-w-none w-screen h-screen rounded-none",
};

interface BecomeHostDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    size?: DialogSize;
}

export function BecomeHostDialog({ isOpen, onOpenChange, size = "md" }: BecomeHostDialogProps) {
    const { mutate: becomeHost, isPending } = useBecomeHost();

    const form = useForm<BecomeHostFormValues>({
        resolver: zodResolver(becomeHostSchema),
        defaultValues: {
            host_type: undefined,
            business_name: "",
            phone: "",
            city: "",
            country: "",
            venue_types: [],
            listing_count: undefined,
            bio: "",
        },
    });

    const hostType = form.watch("host_type");
    const bio = form.watch("bio") ?? "";

    function onSubmit(_values: BecomeHostFormValues) {
        becomeHost(undefined, {
            onSuccess: () => {
                toast.success("You are now a host! Start listing your venues.");
                onOpenChange(false);
                form.reset();
            },
            onError: (err) => {
                toast.error(err.message);
            },
        });
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className={cn(sizeClasses[size], "gap-0 p-0 overflow-hidden")}>
                <DialogHeader className="px-6 pt-6 pb-4">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="size-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
                            <span className="text-primary-foreground font-bold text-sm">S</span>
                        </div>
                        <DialogTitle className="text-xl font-bold">Become a Host</DialogTitle>
                    </div>
                    <DialogDescription className="text-sm text-muted-foreground">
                        List your space on SpaceBook and start earning. Fill in a few details and we&apos;ll get you set up.
                    </DialogDescription>
                </DialogHeader>

                <Separator />

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="max-h-[62vh] overflow-y-auto px-6 py-5 space-y-6 no-scrollbar">

                            {/* ── Section 1: About you ── */}
                            <Section title="About you">
                                <FormField
                                    control={form.control}
                                    name="host_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Are you hosting as…</FormLabel>
                                            <FormControl>
                                                <RadioGroup
                                                    onValueChange={field.onChange}
                                                    value={field.value}
                                                    className="grid grid-cols-2 gap-3 pt-1"
                                                >
                                                    {[
                                                        { value: "individual", label: "An Individual", sub: "Personal spaces" },
                                                        { value: "business", label: "A Business", sub: "Company or brand" },
                                                    ].map((opt) => (
                                                        <label
                                                            key={opt.value}
                                                            htmlFor={opt.value}
                                                            className={cn(
                                                                "flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                                                                field.value === opt.value
                                                                    ? "border-primary bg-primary/5"
                                                                    : "border-border hover:bg-muted/50"
                                                            )}
                                                        >
                                                            <RadioGroupItem value={opt.value} id={opt.value} className="mt-0.5" />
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

                                {hostType === "business" && (
                                    <FormField
                                        control={form.control}
                                        name="business_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Business / trading name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Acme Events Ltd." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )}

                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Contact phone</FormLabel>
                                            <FormControl>
                                                <Input type="tel" placeholder="+1 555 000 0000" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </Section>

                            {/* ── Section 2: Your space ── */}
                            <Section title="Your space">
                                <FormField
                                    control={form.control}
                                    name="venue_types"
                                    render={() => (
                                        <FormItem>
                                            <FormLabel>What type of space will you list?</FormLabel>
                                            <p className="text-xs text-muted-foreground -mt-1">Select all that apply</p>
                                            <div className="grid grid-cols-2 gap-2 pt-1">
                                                {venueTypes.map((type) => (
                                                    <FormField
                                                        key={type}
                                                        control={form.control}
                                                        name="venue_types"
                                                        render={({ field }) => (
                                                            <FormItem className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer hover:bg-muted/50 transition-colors">
                                                                <FormControl>
                                                                    <Checkbox
                                                                        checked={field.value?.includes(type)}
                                                                        onCheckedChange={(checked) => {
                                                                            const next = checked
                                                                                ? [...(field.value ?? []), type]
                                                                                : (field.value ?? []).filter((v) => v !== type);
                                                                            field.onChange(next);
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                                <FormLabel className="text-sm font-normal cursor-pointer mb-0!">
                                                                    {venueTypeLabels[type]}
                                                                </FormLabel>
                                                            </FormItem>
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="listing_count"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>How many spaces do you plan to list?</FormLabel>
                                            <FormControl>
                                                <RadioGroup
                                                    onValueChange={field.onChange}
                                                    value={field.value}
                                                    className="flex gap-3 pt-1"
                                                >
                                                    {(["1", "2-5", "6+"] as const).map((v) => (
                                                        <label
                                                            key={v}
                                                            htmlFor={`count-${v}`}
                                                            className={cn(
                                                                "flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 cursor-pointer text-sm font-medium transition-colors",
                                                                field.value === v
                                                                    ? "border-primary bg-primary/5 text-primary"
                                                                    : "border-border hover:bg-muted/50"
                                                            )}
                                                        >
                                                            <RadioGroupItem value={v} id={`count-${v}`} className="sr-only" />
                                                            {v}
                                                        </label>
                                                    ))}
                                                </RadioGroup>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </Section>

                            {/* ── Section 3: Location ── */}
                            <Section title="Location">
                                <div className="grid grid-cols-2 gap-3">
                                    <FormField
                                        control={form.control}
                                        name="city"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>City</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="New York" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="country"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Country</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="United States" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </Section>

                            {/* ── Section 4: Tell us more ── */}
                            <Section title="Tell us more">
                                <FormField
                                    control={form.control}
                                    name="bio"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Describe your space</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Tell potential guests what makes your space unique — layout, atmosphere, what events it's great for…"
                                                    className="resize-none min-h-[100px]"
                                                    maxLength={500}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <div className="flex justify-between items-center">
                                                <FormMessage />
                                                <span className="text-xs text-muted-foreground ml-auto">
                                                    {bio.length}/500
                                                </span>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            </Section>
                        </div>

                        {/* Footer */}
                        <Separator />
                        <div className="px-6 py-4 flex gap-3 justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isPending}>
                                {isPending ? "Submitting…" : "Submit application"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</h3>
            {children}
        </div>
    );
}
