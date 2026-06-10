"use client";

import { useQuery } from "@tanstack/react-query";
import {
    getAdminOverview,
    getAdminRevenueTrend,
    getAdminUserGrowth,
    getAdminRecentBookings,
    getHostOverview,
    getHostRevenueTrend,
    getHostBookingsTrend,
    getHostRecentBookings,
} from "@/lib/services/analytics";
import { useAuthStore } from "@/store/auth-store";

export function useAdminOverview() {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "admin", "overview"],
        queryFn: () => getAdminOverview(),
        enabled: !!user && user.role === "admin",
    });
}

export function useAdminRevenueTrend(months = 6) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "admin", "revenue-trend", months],
        queryFn: () => getAdminRevenueTrend(months),
        enabled: !!user && user.role === "admin",
    });
}

export function useAdminUserGrowth(months = 6) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "admin", "user-growth", months],
        queryFn: () => getAdminUserGrowth(months),
        enabled: !!user && user.role === "admin",
    });
}

export function useAdminRecentBookings(limit = 8) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "admin", "recent-bookings", limit],
        queryFn: () => getAdminRecentBookings(limit),
        enabled: !!user && user.role === "admin",
    });
}

export function useHostOverview() {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "host", "overview"],
        queryFn: () => getHostOverview(),
        enabled: !!user && (user.role === "host" || user.role === "admin"),
    });
}

export function useHostRevenueTrend(days = 7) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "host", "revenue-trend", days],
        queryFn: () => getHostRevenueTrend(days),
        enabled: !!user && (user.role === "host" || user.role === "admin"),
    });
}

export function useHostBookingsTrend(days = 7) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "host", "bookings-trend", days],
        queryFn: () => getHostBookingsTrend(days),
        enabled: !!user && (user.role === "host" || user.role === "admin"),
    });
}

export function useHostRecentBookings(limit = 8) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["analytics", "host", "recent-bookings", limit],
        queryFn: () => getHostRecentBookings(limit),
        enabled: !!user && (user.role === "host" || user.role === "admin"),
    });
}
