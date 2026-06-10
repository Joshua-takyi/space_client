import { apiClient } from "@/lib/api/client";
import type { AdminOverviewResponse, ChartPoint, HostOverviewResponse, RecentBookingResponse } from "@/types";

export async function getAdminOverview(): Promise<AdminOverviewResponse> {
    const res = await apiClient.get<AdminOverviewResponse>("/api/v1/admin/analytics/overview");
    return res.data;
}

export async function getAdminRevenueTrend(months = 6): Promise<ChartPoint[]> {
    const res = await apiClient.get<ChartPoint[]>("/api/v1/admin/analytics/revenue-trend", { params: { months } });
    return res.data;
}

export async function getAdminUserGrowth(months = 6): Promise<ChartPoint[]> {
    const res = await apiClient.get<ChartPoint[]>("/api/v1/admin/analytics/user-growth", { params: { months } });
    return res.data;
}

export async function getAdminRecentBookings(limit = 8): Promise<RecentBookingResponse[]> {
    const res = await apiClient.get<RecentBookingResponse[]>("/api/v1/admin/analytics/recent-bookings", { params: { limit } });
    return res.data;
}

export async function getHostOverview(): Promise<HostOverviewResponse> {
    const res = await apiClient.get<HostOverviewResponse>("/api/v1/host/analytics/overview");
    return res.data;
}

export async function getHostRevenueTrend(days = 7): Promise<ChartPoint[]> {
    const res = await apiClient.get<ChartPoint[]>("/api/v1/host/analytics/revenue-trend", { params: { days } });
    return res.data;
}

export async function getHostBookingsTrend(days = 7): Promise<ChartPoint[]> {
    const res = await apiClient.get<ChartPoint[]>("/api/v1/host/analytics/bookings-trend", { params: { days } });
    return res.data;
}

export async function getHostRecentBookings(limit = 8): Promise<RecentBookingResponse[]> {
    const res = await apiClient.get<RecentBookingResponse[]>("/api/v1/host/analytics/recent-bookings", { params: { limit } });
    return res.data;
}
