import type { DateTimeString, PromotionTier, PromotionStatus } from "./shared.types";

export interface PromotionResponse {
  id: string;
  venue_id: string;
  user_id: string;
  tier: PromotionTier;
  weight: number;
  status: PromotionStatus;
  started_at: DateTimeString;
  expires_at: DateTimeString;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

export interface PromotionMetricsResponse {
  id: string;
  promotion_id: string;
  venue_id: string;
  impressions: number;
  clicks: number;
  conversions: number;
  date: DateTimeString;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

export interface CreatePromotionRequest {
  venue_id: string;
  tier: PromotionTier;
  expires_at: DateTimeString;
}
