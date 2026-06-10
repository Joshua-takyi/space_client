import { z } from "zod";

export const venueTypes = [
    "event_space",
    "meeting_room",
    "photo_studio",
    "recording_studio",
    "outdoor_garden",
    "coworking",
    "other",
] as const;

export type VenueType = (typeof venueTypes)[number];

export const venueTypeLabels: Record<VenueType, string> = {
    event_space: "Event Space",
    meeting_room: "Meeting Room",
    photo_studio: "Photography Studio",
    recording_studio: "Recording Studio",
    outdoor_garden: "Outdoor / Garden",
    coworking: "Coworking Space",
    other: "Other",
};

export const becomeHostSchema = z.object({
    host_type: z.enum(["individual", "business"], {
        required_error: "Please select a host type",
    }),
    business_name: z.string().optional(),
    phone: z.string().min(7, "Enter a valid phone number"),
    city: z.string().min(2, "City is required"),
    country: z.string().min(2, "Country is required"),
    venue_types: z.array(z.enum(venueTypes)).min(1, "Select at least one venue type"),
    listing_count: z.enum(["1", "2-5", "6+"], {
        required_error: "Please select how many spaces you plan to list",
    }),
    bio: z.string().min(20, "Tell us a bit more (at least 20 characters)").max(500),
});

export type BecomeHostFormValues = z.infer<typeof becomeHostSchema>;
