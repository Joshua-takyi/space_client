import type { DateTimeString, VenueStatus, ContactPreference } from "./shared.types";

export interface FavouriteVenueSummary {
  id: string;
  created_by: string;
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
  thumbnail_url?: string;
  contact_phone?: string;
  contact_email?: string;
  whatsapp_number?: string;
  contact_preference: ContactPreference;
  status: VenueStatus;
  view_count: number;
  booking_count: number;
  listed_at: DateTimeString;
  expires_at: DateTimeString;
  renewed_at?: DateTimeString;
  renewal_count: number;
  is_active: boolean;
}

export interface FavouriteResponse {
  id: string;
  user_id: string;
  venue_id: string;
  venue: FavouriteVenueSummary;
  favourited_at: DateTimeString;
}

export interface IsFavouritedResponse {
  is_favourited: boolean;
}
