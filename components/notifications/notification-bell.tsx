"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { BellDotIcon } from "@hugeicons/core-free-icons";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    useUnreadNotificationCount,
    useNotifications,
    useMarkNotificationAsRead,
    useMarkAllNotificationsAsRead,
    useNotificationStream,
} from "@/hooks/use-notifications";
import type { NotificationResponse } from "@/types";
import { cn, timeAgo } from "@/lib/utils";

function NotificationItem({ notification }: { notification: NotificationResponse }) {
    const { mutate: markAsRead } = useMarkNotificationAsRead();

    return (
        <button
            onClick={() => !notification.is_read && markAsRead(notification.id)}
            className={cn(
                "w-full text-left rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/60",
                !notification.is_read && "bg-primary/5",
            )}
        >
            <div className="flex items-start gap-2">
                {!notification.is_read && (
                    <span className="mt-1.5 size-1.5 rounded-full bg-primary shrink-0" />
                )}
                <div className={cn("min-w-0 flex-1", notification.is_read && "pl-3.5")}>
                    <p className="text-sm font-medium leading-tight truncate">{notification.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
                    <p className="text-[11px] text-muted-foreground/70 mt-1">{timeAgo(notification.created_at)}</p>
                </div>
            </div>
        </button>
    );
}

export function NotificationBell() {
    useNotificationStream();

    const { data: unread } = useUnreadNotificationCount();
    const { data, isLoading } = useNotifications({ page: 1, page_size: 10 });
    const { mutate: markAllAsRead, isPending: markingAll } = useMarkAllNotificationsAsRead();

    const notifications = data?.data ?? [];
    const unreadCount = unread?.count ?? 0;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className="relative p-2 rounded-lg hover:bg-muted transition-colors"
                    aria-label="Notifications"
                >
                    <HugeiconsIcon icon={BellDotIcon} size={20} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold leading-none">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                    <p className="text-sm font-semibold">Notifications</p>
                    {unreadCount > 0 && (
                        <button
                            onClick={() => markAllAsRead()}
                            disabled={markingAll}
                            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
                        >
                            Mark all as read
                        </button>
                    )}
                </div>

                <div className="max-h-96 overflow-y-auto p-2 space-y-1">
                    {isLoading ? (
                        <p className="text-sm text-muted-foreground text-center py-6">Loading…</p>
                    ) : notifications.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">No notifications yet.</p>
                    ) : (
                        notifications.map((n) => <NotificationItem key={n.id} notification={n} />)
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
