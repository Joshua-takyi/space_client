"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listNotifications, getUnreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead } from "@/lib/services/notifications";
import { useAuthStore } from "@/store/auth-store";
import type { NotificationResponse, PaginationQuery, UnreadCountResponse } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export function useNotifications(params?: PaginationQuery) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["notifications", "list", params],
        queryFn: () => listNotifications(params),
        enabled: !!user,
    });
}

export function useUnreadNotificationCount() {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["notifications", "unread-count"],
        queryFn: () => getUnreadNotificationCount(),
        enabled: !!user,
    });
}

export function useMarkNotificationAsRead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => markNotificationAsRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
    });
}

export function useMarkAllNotificationsAsRead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: () => markAllNotificationsAsRead(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
    });
}

/**
 * Opens a Server-Sent Events connection for real-time notifications and
 * keeps the React Query caches (list + unread count) in sync. Mount this
 * once near the root of the authenticated app (e.g. in the navbar).
 */
export function useNotificationStream() {
    const user = useAuthStore((s) => s.user);
    const token = useAuthStore((s) => s.token);
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!user || !token) return;

        const url = `${BASE_URL}/api/v1/notifications/stream?token=${encodeURIComponent(token)}`;
        const source = new EventSource(url);

        source.addEventListener("notification", (event) => {
            const notification = JSON.parse((event as MessageEvent).data) as NotificationResponse;

            queryClient.setQueryData<UnreadCountResponse>(["notifications", "unread-count"], (old) => ({
                count: (old?.count ?? 0) + (notification.is_read ? 0 : 1),
            }));
            queryClient.invalidateQueries({ queryKey: ["notifications", "list"] });

            toast(notification.title, { description: notification.message });
        });

        return () => {
            source.close();
        };
    }, [user, token, queryClient]);
}
