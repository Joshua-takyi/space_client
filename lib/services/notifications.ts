import { apiClient } from "@/lib/api/client";
import type {
    NotificationResponse,
    PaginatedResponse,
    PaginationQuery,
    UnreadCountResponse,
} from "@/types";

export async function listNotifications(params?: PaginationQuery): Promise<PaginatedResponse<NotificationResponse>> {
    const res = await apiClient.get<PaginatedResponse<NotificationResponse>>("/api/v1/notifications", { params });
    return res.data;
}

export async function getUnreadNotificationCount(): Promise<UnreadCountResponse> {
    const res = await apiClient.get<UnreadCountResponse>("/api/v1/notifications/unread-count");
    return res.data;
}

export async function markNotificationAsRead(id: string): Promise<NotificationResponse> {
    const res = await apiClient.patch<NotificationResponse>(`/api/v1/notifications/${id}/read`);
    return res.data;
}

export async function markAllNotificationsAsRead(): Promise<void> {
    await apiClient.post("/api/v1/notifications/read-all");
}
