import { z } from "zod";

const toOptionalNumber = z.preprocess(
    (v) => (v === "" || v == null ? undefined : Number(v)),
    z.number().positive("Must be a positive number").optional()
);

const baseVenueFields = {
    name: z.string().min(3, "Name must be at least 3 characters"),
    category_id: z.string().min(1, "Please select a category"),
    description: z
        .string()
        .max(2000, "Maximum 2000 characters")
        .refine((v) => !v || v.length === 0 || v.length >= 20, "Add at least 20 characters")
        .optional(),
    capacity: toOptionalNumber,
    price_per_hour: toOptionalNumber,
    price_per_day: toOptionalNumber,
    currency: z.string().default("USD"),
    address: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    state: z.string().optional(),
    country: z.string().min(2, "Country is required"),
    latitude: z.preprocess(
        (v) => (v === "" || v == null ? undefined : Number(v)),
        z.number().min(-90, "Must be between -90 and 90").max(90, "Must be between -90 and 90").optional()
    ),
    longitude: z.preprocess(
        (v) => (v === "" || v == null ? undefined : Number(v)),
        z.number().min(-180, "Must be between -180 and 180").max(180, "Must be between -180 and 180").optional()
    ),
    contact_phone: z
        .string()
        .regex(/^\+[1-9]\d{6,14}$/, "Must be in international format, e.g. +233201234567")
        .optional()
        .or(z.literal("")),
    contact_email: z
        .string()
        .email("Enter a valid email")
        .optional()
        .or(z.literal("")),
    whatsapp_number: z
        .string()
        .regex(/^\+[1-9]\d{6,14}$/, "Must be in international format, e.g. +233201234567")
        .optional()
        .or(z.literal("")),
    contact_preference: z.enum(["phone", "email", "whatsapp"], {
        required_error: "Please select a preferred contact method",
    }),
    additional_rules: z
        .array(z.string().min(1, "Rule cannot be empty").max(500, "Rule too long"))
        .default([]),
    cancellation_policy: z
        .enum(["flexible", "moderate", "strict", "non_refundable"], {
            invalid_type_error: "Select a valid cancellation policy",
        })
        .optional(),
};

const contactRefine = (d: { contact_phone?: unknown; contact_email?: unknown; whatsapp_number?: unknown }) =>
    !!(d.contact_phone || d.contact_email || d.whatsapp_number);

const contactRefineOpts = {
    message: "Provide at least one contact method (phone, email, or WhatsApp)",
    path: ["contact_phone"] as string[],
};

export const createVenueSchema = z
    .object({ ...baseVenueFields, amenity_ids: z.array(z.string()).default([]) })
    .refine(contactRefine, contactRefineOpts);

export type CreateVenueFormValues = z.infer<typeof createVenueSchema>;

export const updateVenueSchema = z.object(baseVenueFields).refine(contactRefine, contactRefineOpts);

export type UpdateVenueFormValues = z.infer<typeof updateVenueSchema>;
