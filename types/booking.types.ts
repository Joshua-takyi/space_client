import type { DateTimeString, VenueResponse } from "./index";

export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";

export interface BookingResponse {
    id: string;
    venue_id: string;
    user_id: string;
    host_id: string;
    status: BookingStatus;
    event_type?: string;
    start_time: DateTimeString;
    end_time: DateTimeString;
    guests?: number;
    total_price?: number;
    currency: string;
    note?: string;
    cancellation_reason?: string;
    cancelled_by?: string;
    created_at: DateTimeString;
    updated_at: DateTimeString;
    venue?: VenueResponse;
}

export interface CreateBookingRequest {
    venue_id: string;
    event_type?: string;
    start_time: DateTimeString;
    end_time: DateTimeString;
    guests?: number;
    note?: string;
}

export interface UpdateBookingStatusRequest {
    status: "confirmed" | "rejected";
}

export interface CancelBookingRequest {
    reason?: string;
}

export interface AdminBookingResponse {
    id: string;
    status: BookingStatus;
    event_type?: string;
    start_time: DateTimeString;
    end_time: DateTimeString;
    guests?: number;
    total_price?: number;
    currency: string;
    created_at: DateTimeString;
    venue_name: string;
    guest_name: string;
    host_name: string;
}
