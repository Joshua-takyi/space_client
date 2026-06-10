import type { DateTimeString, ContactPreference, VenueStatus } from "./shared.types";
import type { AmenityResponse } from "./amenity.types";

export interface VenueResponse {
  id: string;
  created_by: string;
  host_name: string;
  category_id?: string;
  name: string;
  slug: string;
  description?: string;
  capacity?: number;
  price_per_hour?: number;
  price_per_day?: number;
  currency: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  amenities: AmenityResponse[];
  thumbnail_url?: string;
  image_urls: string[];
  video_url?: string;
  contact_phone?: string;
  contact_email?: string;
  whatsapp_number?: string;
  contact_preference: ContactPreference;
  additional_rules: string[];
  cancellation_policy?: string;
  status: VenueStatus;
  listed_at: DateTimeString;
  expires_at: DateTimeString;
  renewed_at?: DateTimeString;
  renewal_count: number;
  view_count: number;
  booking_count: number;
  is_active: boolean;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

export interface CreateVenueRequest {
  category_id: string;
  amenity_ids?: string[];
  name: string;
  description?: string;
  capacity?: number;
  price_per_hour?: number;
  price_per_day?: number;
  currency?: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  contact_phone?: string;
  contact_email?: string;
  whatsapp_number?: string;
  contact_preference: ContactPreference;
  additional_rules?: string[];
  cancellation_policy?: string;
}

export interface UpdateVenueRequest {
  category_id?: string;
  name?: string;
  description?: string;
  capacity?: number;
  price_per_hour?: number;
  price_per_day?: number;
  currency?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  contact_phone?: string;
  contact_email?: string;
  whatsapp_number?: string;
  contact_preference?: ContactPreference;
  additional_rules?: string[];
  cancellation_policy?: string;
}

export interface VenueFilterQuery {
  city?: string;
  country?: string;
  category_id?: string;
  page?: number;
  page_size?: number;
}

export interface VenueSearchQuery {
  q: string;
  page?: number;
  page_size?: number;
}
