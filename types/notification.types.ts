export type NotificationType =
    | "booking_created"
    | "booking_confirmed"
    | "booking_rejected"
    | "booking_cancelled"
    | "booking_completed"
    | "payment_success"
    | "payment_refunded"
    | "review_received"
    | "venue_suspended"
    | "venue_activated";

export interface NotificationResponse {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, unknown>;
    is_read: boolean;
    created_at: string;
}

export interface UnreadCountResponse {
    count: number;
}
