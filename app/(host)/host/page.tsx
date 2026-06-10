"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Building01Icon, Wallet01Icon, Calendar03Icon, EyeIcon } from "@hugeicons/core-free-icons";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/dashboard/metric-card";
import { AreaChart } from "@/components/dashboard/area-chart";
import { BarChart } from "@/components/dashboard/bar-chart";
import { TransactionsCard } from "@/components/dashboard/transactions-card";
import { useMyVenues } from "@/hooks/use-venues";
import { useUpdateBookingStatus } from "@/hooks/use-bookings";
import { useHostOverview, useHostRevenueTrend, useHostBookingsTrend, useHostRecentBookings } from "@/hooks/use-analytics";
import { useAuthStore } from "@/store/auth-store";
import { cn, timeAgo } from "@/lib/utils";
import { bookingsToTransactions } from "@/lib/analytics-utils";
import Wrapper from "@/components/wrapper";
import type { RecentBookingResponse } from "@/types";

const STATUS_STYLES: Record<string, string> = {
    active: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
    draft: "bg-slate-100 text-slate-600 dark:bg-slate-900/20 dark:text-slate-400",
    expired: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
    suspended: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
};

export default function HostDashboardPage() {
    const user = useAuthStore((s) => s.user);
    const { data, isLoading } = useMyVenues(1, 50);
    const { data: overview } = useHostOverview();
    const { data: revenueTrend } = useHostRevenueTrend();
    const { data: bookingsTrend } = useHostBookingsTrend();
    const { data: recentBookings } = useHostRecentBookings();

    const venues = data?.data ?? [];
    const weeklyRevenue = (revenueTrend ?? []).reduce((sum, d) => sum + d.value, 0);

    return (
        <main>
            <Wrapper fluid={true}>
                <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}
                        </h1>
                        <p className="text-muted-foreground text-sm mt-1">Here&apos;s what&apos;s happening with your venues today.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild>
                            <Link href="/host/venues/new">
                                <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                                List a venue
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Metric cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                        label="Total revenue"
                        value={`GHS ${(overview?.total_revenue ?? 0).toLocaleString()}`}
                        icon={Wallet01Icon}
                        delta={overview?.revenue_delta}
                        caption="vs last week"
                    />
                    <MetricCard
                        label="Total bookings"
                        value={isLoading ? "—" : `${overview?.total_bookings ?? 0}`}
                        icon={Calendar03Icon}
                        delta={overview?.bookings_delta}
                        caption="vs last week"
                    />
                    <MetricCard
                        label="Active venues"
                        value={isLoading ? "—" : `${overview?.active_venues ?? 0}`}
                        icon={Building01Icon}
                        caption={`${venues.length} total listed`}
                    />
                    <MetricCard
                        label="Total views"
                        value={isLoading ? "—" : (overview?.total_views ?? 0).toLocaleString()}
                        icon={EyeIcon}
                        caption="Across all venues"
                    />
                </div>

                {/* Charts */}
                <div className="grid lg:grid-cols-3 gap-4">
                    <Card className="lg:col-span-2 rounded-2xl gap-4">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-base font-semibold">Revenue overview</CardTitle>
                                <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
                            </div>
                            <p className="text-xl font-bold tracking-tight">GHS {weeklyRevenue.toLocaleString()}</p>
                        </CardHeader>
                        <CardContent>
                            <AreaChart data={revenueTrend ?? []} gradientId="host-revenue" className="w-full h-28" />
                        </CardContent>
                    </Card>
                    <Card className="rounded-2xl gap-4">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">Bookings this week</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <BarChart data={bookingsTrend ?? []} />
                        </CardContent>
                    </Card>
                </div>

                {/* Pending bookings */}
                <HostPendingBookingsCard recentBookings={recentBookings ?? []} />

                {/* Venues + payments */}
                <div className="grid lg:grid-cols-2 gap-4">
                    <Card className="rounded-2xl p-0 gap-0 overflow-hidden">
                        <CardHeader className="px-5 py-4 border-b border-border flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-base font-semibold">My venues</CardTitle>
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/host/venues">View all</Link>
                            </Button>
                        </CardHeader>
                        <div className="divide-y divide-border">
                            {isLoading &&
                                Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="px-5 py-3.5">
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                ))}
                            {!isLoading &&
                                venues.slice(0, 5).map((venue) => (
                                    <div key={venue.id} className="px-5 py-3.5 flex items-center gap-3">
                                        <div className="size-10 rounded-lg bg-muted overflow-hidden shrink-0">
                                            {venue.thumbnail_url && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={venue.thumbnail_url} alt={venue.name} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium truncate">{venue.name}</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {venue.city} · {venue.booking_count} bookings · {venue.view_count} views
                                            </p>
                                        </div>
                                        <Badge
                                            className={cn("text-xs border-0 capitalize shrink-0", STATUS_STYLES[venue.status] ?? STATUS_STYLES.draft)}
                                        >
                                            {venue.status}
                                        </Badge>
                                    </div>
                                ))}
                            {!isLoading && venues.length === 0 && (
                                <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                    No venues yet.{" "}
                                    <Link href="/host/venues/new" className="text-primary underline">
                                        List one
                                    </Link>
                                    .
                                </p>
                            )}
                        </div>
                    </Card>

                    <TransactionsCard title="Recent payments" transactions={bookingsToTransactions(recentBookings ?? [])} />
                </div>
            </Wrapper>
        </main>
    );
}

function HostPendingBookingsCard({ recentBookings }: { recentBookings: RecentBookingResponse[] }) {
    const queryClient = useQueryClient();
    const { mutate: updateStatus, isPending } = useUpdateBookingStatus();

    const items = recentBookings.filter((b) => b.status === "pending").slice(0, 5);

    function handleDecide(id: string, status: "confirmed" | "rejected") {
        updateStatus(
            { id, data: { status } },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ["analytics", "host"] });
                    toast.success(status === "confirmed" ? "Booking confirmed." : "Booking declined.");
                },
                onError: () => toast.error("Failed to update booking."),
            }
        );
    }

    return (
        <Card className="rounded-2xl p-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-4 border-b border-border flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base font-semibold">Pending booking requests</CardTitle>
                {items.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                        {items.length} pending
                    </Badge>
                )}
            </CardHeader>
            <div className="divide-y divide-border">
                {items.map((item) => (
                    <div key={item.id} className="px-5 py-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{item.venue_name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">Requested by {item.guest_name}</p>
                            <p className="text-[11px] text-muted-foreground mt-1">{timeAgo(item.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-sm font-semibold hidden sm:inline">
                                {item.currency} {item.amount.toLocaleString()}
                            </span>
                            <Button variant="outline" size="sm" disabled={isPending} onClick={() => handleDecide(item.id, "rejected")}>
                                Decline
                            </Button>
                            <Button size="sm" disabled={isPending} onClick={() => handleDecide(item.id, "confirmed")}>
                                Confirm
                            </Button>
                        </div>
                    </div>
                ))}
                {items.length === 0 && (
                    <p className="px-5 py-8 text-center text-sm text-muted-foreground">No pending booking requests.</p>
                )}
            </div>
        </Card>
    );
}
