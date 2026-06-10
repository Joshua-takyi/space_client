import { z } from "zod";

export const categorySchema = z.object({
    name: z.string().min(1, "Name is required").max(100),
    label: z.string().min(1, "Label is required").max(100),
    is_active: z.boolean().optional(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const amenitySchema = z.object({
    name: z.string().min(1, "Name is required").max(100),
    label: z.string().min(1, "Label is required").max(100),
    is_active: z.boolean().optional(),
});

export type AmenityFormValues = z.infer<typeof amenitySchema>;
