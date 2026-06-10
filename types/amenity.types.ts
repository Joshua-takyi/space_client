import type { DateTimeString } from "./shared.types";

export interface AmenityResponse {
  id: string;
  name: string;
  label: string;
  image_url?: string;
  is_active: boolean;
  created_at: DateTimeString;
}

export interface CreateAmenityRequest {
  name: string;
  label: string;
}

export interface UpdateAmenityRequest {
  name?: string;
  label?: string;
  is_active?: boolean;
}
