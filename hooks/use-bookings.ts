"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    createBooking,
    getBooking,
    listMyBookings,
    listHostBookings,
    listVenueBookings,
    updateBookingStatus,
    cancelBooking,
    becomeHost,
    adminListBookings,
} from "@/lib/services/bookings";
import { useAuthStore } from "@/store/auth-store";
import type {
    CreateBookingRequest,
    UpdateBookingStatusRequest,
    CancelBookingRequest,
    PaginationQuery,
} from "@/types";

export function useCreateBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateBookingRequest) => createBooking(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
        },
    });
}

export function useBooking(id: string) {
    return useQuery({
        queryKey: ["bookings", id],
        queryFn: () => getBooking(id),
        enabled: !!id,
    });
}

export function useMyBookings(params?: PaginationQuery) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["bookings", "my", params],
        queryFn: () => listMyBookings(params),
        enabled: !!user,
    });
}

export function useHostBookings(status = "", page = 1, pageSize = 20) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["bookings", "host", status, page, pageSize],
        queryFn: () => listHostBookings(status, page, pageSize),
        enabled: !!user && (user.role === "host" || user.role === "admin"),
    });
}

export function useVenueBookings(venueId: string, params?: PaginationQuery) {
    return useQuery({
        queryKey: ["bookings", "venue", venueId, params],
        queryFn: () => listVenueBookings(venueId, params),
        enabled: !!venueId,
    });
}

export function useUpdateBookingStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateBookingStatusRequest }) =>
            updateBookingStatus(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            queryClient.invalidateQueries({ queryKey: ["bookings", id] });
        },
    });
}

export function useCancelBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data?: CancelBookingRequest }) =>
            cancelBooking(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            queryClient.invalidateQueries({ queryKey: ["bookings", id] });
        },
    });
}

export function useAdminBookings(status = "", page = 1, pageSize = 20) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["admin", "bookings", status, page, pageSize],
        queryFn: () => adminListBookings(status, page, pageSize),
        enabled: !!user && user.role === "admin",
    });
}

export function useBecomeHost() {
    const setAuth = useAuthStore((s) => s.setAuth);
    const { user, token } = useAuthStore.getState();
    return useMutation({
        mutationFn: becomeHost,
        onSuccess: (data) => {
            if (user && token) {
                setAuth({ ...user, role: data.role as "host" }, token);
            }
        },
    });
}
