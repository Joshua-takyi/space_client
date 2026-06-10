export interface ChartPoint {
    label: string;
    value: number;
}

export interface DeltaResponse {
    value: string;
    trend: "up" | "down" | "neutral";
}

export interface AdminOverviewResponse {
    total_users: number;
    total_venues: number;
    total_bookings: number;
    total_revenue: number;
    revenue_delta: DeltaResponse;
    users_delta: DeltaResponse;
    venues_delta: DeltaResponse;
    bookings_delta: DeltaResponse;
}

export interface HostOverviewResponse {
    total_venues: number;
    active_venues: number;
    total_views: number;
    total_bookings: number;
    total_revenue: number;
    revenue_delta: DeltaResponse;
    bookings_delta: DeltaResponse;
}

export interface RecentBookingResponse {
    id: string;
    venue_name: string;
    guest_name: string;
    status: string;
    amount: number;
    currency: string;
    created_at: string;
}
