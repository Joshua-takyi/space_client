import type { DateTimeString, SubscriptionPlan, SubscriptionStatus } from "./shared.types";

export interface SubscriptionResponse {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  max_venues: number;
  video_enabled: boolean;
  status: SubscriptionStatus;
  started_at: DateTimeString;
  expires_at?: DateTimeString;
  renewed_at?: DateTimeString;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}
