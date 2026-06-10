/** ISO 8601 date-time string as returned by the API */
export type DateTimeString = string;

// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = "user" | "host" | "admin";

export type VenueStatus = "active" | "expired" | "suspended" | "draft";

export type ContactPreference = "phone" | "email" | "whatsapp";

export type MediaType = "image" | "video";

export type PromotionTier = "diamond" | "gold" | "platinum";

export type PromotionStatus = "active" | "expired" | "paused";

export type SubscriptionPlan = "free" | "premium";

export type SubscriptionStatus = "active" | "expired" | "cancelled";

export type TransactionType = "subscription" | "promotion" | "booking";

export type TransactionStatus = "pending" | "success" | "failed" | "refunded";

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PaginationQuery {
  page?: number;
  page_size?: number;
}

// ─── API envelope ─────────────────────────────────────────────────────────────

/** Raw envelope from the backend before the axios interceptor unwraps it */
export interface ApiEnvelope<T> {
  data: T;
}

/** Shape of all non-2xx responses */
export interface ApiErrorBody {
  error: string;
}
