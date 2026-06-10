import { apiClient } from "@/lib/api/client";
import type {
    BookingResponse,
    AdminBookingResponse,
    CreateBookingRequest,
    UpdateBookingStatusRequest,
    CancelBookingRequest,
    PaginatedResponse,
    PaginationQuery,
} from "@/types";

export async function createBooking(data: CreateBookingRequest): Promise<BookingResponse> {
    const res = await apiClient.post<BookingResponse>("/api/v1/bookings", data);
    return res.data;
}

export async function getBooking(id: string): Promise<BookingResponse> {
    const res = await apiClient.get<BookingResponse>(`/api/v1/bookings/${id}`);
    return res.data;
}

export async function listMyBookings(params?: PaginationQuery): Promise<PaginatedResponse<BookingResponse>> {
    const res = await apiClient.get<PaginatedResponse<BookingResponse>>("/api/v1/bookings", { params });
    return res.data;
}

export async function listHostBookings(status = "", page = 1, pageSize = 20): Promise<PaginatedResponse<AdminBookingResponse>> {
    const res = await apiClient.get<PaginatedResponse<AdminBookingResponse>>("/api/v1/bookings/host", {
        params: { status: status || undefined, page, page_size: pageSize },
    });
    return res.data;
}

export async function listVenueBookings(venueId: string, params?: PaginationQuery): Promise<PaginatedResponse<BookingResponse>> {
    const res = await apiClient.get<PaginatedResponse<BookingResponse>>(`/api/v1/venues/${venueId}/bookings`, { params });
    return res.data;
}

export async function updateBookingStatus(id: string, data: UpdateBookingStatusRequest): Promise<BookingResponse> {
    const res = await apiClient.patch<BookingResponse>(`/api/v1/bookings/${id}/status`, data);
    return res.data;
}

export async function cancelBooking(id: string, data?: CancelBookingRequest): Promise<BookingResponse> {
    const res = await apiClient.post<BookingResponse>(`/api/v1/bookings/${id}/cancel`, data ?? {});
    return res.data;
}

export async function becomeHost(): Promise<{ id: string; role: string }> {
    const res = await apiClient.post<{ id: string; role: string }>("/api/v1/users/me/become-host");
    return res.data;
}

export async function adminListBookings(status = "", page = 1, pageSize = 20): Promise<PaginatedResponse<AdminBookingResponse>> {
    const res = await apiClient.get<PaginatedResponse<AdminBookingResponse>>("/api/v1/admin/bookings", {
        params: { status: status || undefined, page, page_size: pageSize },
    });
    return res.data;
}
