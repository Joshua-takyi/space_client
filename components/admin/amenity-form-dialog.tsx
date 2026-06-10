"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ImageUploadIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { amenitySchema, type AmenityFormValues } from "@/lib/validators/admin";
import { useCreateAmenity, useUpdateAmenity } from "@/hooks";
import type { AmenityResponse } from "@/types";

import {
    Dialog,
    DialogContent,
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
import { Switch } from "@/components/ui/switch";

interface AmenityFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    amenity?: AmenityResponse;
}

export function AmenityFormDialog({ open, onOpenChange, amenity }: AmenityFormDialogProps) {
    const isEdit = !!amenity;
    const { mutate: create, isPending: creating } = useCreateAmenity();
    const { mutate: update, isPending: updating } = useUpdateAmenity();
    const isPending = creating || updating;

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const form = useForm<AmenityFormValues>({
        resolver: zodResolver(amenitySchema),
        defaultValues: { name: "", label: "", is_active: true },
    });

    useEffect(() => {
        if (open) {
            form.reset(
                amenity
                    ? { name: amenity.name, label: amenity.label, is_active: amenity.is_active }
                    : { name: "", label: "", is_active: true }
            );
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setImageFile(null);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setImagePreview(amenity?.image_url ?? null);
        }
    }, [open, amenity, form]);

    function onImageSelect(file: File) {
        if (imagePreview && imagePreview !== amenity?.image_url) {
            URL.revokeObjectURL(imagePreview);
        }
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    }

    function onImageClear() {
        if (imagePreview && imagePreview !== amenity?.image_url) {
            URL.revokeObjectURL(imagePreview);
        }
        setImageFile(null);
        setImagePreview(null);
    }

    function onSubmit(values: AmenityFormValues) {
        const fd = new FormData();
        fd.append("name", values.name);
        fd.append("label", values.label);
        if (imageFile) fd.append("image", imageFile);

        if (isEdit) {
            if (values.is_active !== undefined) {
                fd.append("is_active", String(values.is_active));
            }
            update(
                { id: amenity.id, formData: fd },
                {
                    onSuccess: () => {
                        toast.success("Amenity updated");
                        onOpenChange(false);
                    },
                    onError: (err) => toast.error(err.message),
                }
            );
        } else {
            create(fd, {
                onSuccess: () => {
                    toast.success("Amenity created");
                    onOpenChange(false);
                },
                onError: (err) => toast.error(err.message),
            });
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Edit amenity" : "New amenity"}</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Name <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="wifi" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="label"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Label <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="Wi-Fi" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Icon image upload */}
                        <div className="space-y-1.5">
                            <p className="text-sm font-medium">
                                Icon image{" "}
                                <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                            </p>
                            {imagePreview ? (
                                <div className="relative w-16 h-16 rounded-xl overflow-hidden border">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={imagePreview} alt="Amenity icon" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={onImageClear}
                                        className="absolute top-0.5 right-0.5 size-5 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                                        aria-label="Remove icon"
                                    >
                                        <HugeiconsIcon icon={Cancel01Icon} size={10} strokeWidth={2} className="text-white" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <input
                                        ref={inputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="sr-only"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) onImageSelect(f);
                                            e.target.value = "";
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => inputRef.current?.click()}
                                        className="flex flex-col items-center justify-center w-16 h-16 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-colors gap-1 text-muted-foreground"
                                    >
                                        <HugeiconsIcon icon={ImageUploadIcon} size={18} strokeWidth={1.5} />
                                        <span className="text-[10px]">Upload</span>
                                    </button>
                                </>
                            )}
                        </div>

                        {isEdit && (
                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <FormItem className="flex items-center justify-between rounded-lg border px-4 py-3">
                                        <FormLabel className="mb-0 cursor-pointer">Active</FormLabel>
                                        <FormControl>
                                            <Switch
                                                checked={field.value ?? true}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isPending} className="min-w-24">
                                {isPending ? "Saving…" : isEdit ? "Save changes" : "Create"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
