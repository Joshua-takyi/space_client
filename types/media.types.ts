import type { DateTimeString, MediaType } from "./shared.types";

export interface MediaResponse {
  id: string;
  venue_id?: string;
  user_id: string;
  type: MediaType;
  url: string;
  public_id: string;
  size_bytes?: number;
  duration_secs?: number;
  is_primary: boolean;
  created_at: DateTimeString;
}
