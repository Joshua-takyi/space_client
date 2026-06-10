"use client";

import { toast } from "sonner";
import { UserGroupIcon, Building01Icon, Calendar03Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/dashboard/metric-card";
import { AreaChart } from "@/components/dashboard/area-chart";
import { BarChart } from "@/components/dashboard/bar-chart";
import { TransactionsCard } from "@/components/dashboard/transactions-card";
import { useAdminVenues, useAdminUpdateVenueStatus } from "@/hooks/use-venues";
import { useAdminOverview, useAdminRevenueTrend, useAdminUserGrowth, useAdminRecentBookings } from "@/hooks/use-analytics";
import { bookingsToTransactions } from "@/lib/analytics-utils";

export function AdminDashboard() {
    const { data: overview } = useAdminOverview();
    const { data: revenueTrend } = useAdminRevenueTrend();
    const { data: userGrowth } = useAdminUserGrowth();
    const { data: recentBookings } = useAdminRecentBookings();

    const totalRevenue = overview?.total_revenue ?? 0;

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Admin Overview</h1>
                    <p className="text-muted-foreground text-sm mt-1">Monitor platform activity and moderate content.</p>
                </div>
            </div>

            {/* Metric cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    label="Platform revenue"
                    value={`GHS ${totalRevenue.toLocaleString()}`}
                    icon={Wallet01Icon}
                    delta={overview?.revenue_delta}
                    caption="vs last month"
                />
                <MetricCard
                    label="Total users"
                    value={(overview?.total_users ?? 0).toLocaleString()}
                    icon={UserGroupIcon}
                    delta={overview?.users_delta}
                    caption="vs last month"
                />
                <MetricCard
                    label="Total venues"
                    value={(overview?.total_venues ?? 0).toLocaleString()}
                    icon={Building01Icon}
                    delta={overview?.venues_delta}
                    caption="vs last month"
                />
                <MetricCard
                    label="Total bookings"
                    value={(overview?.total_bookings ?? 0).toLocaleString()}
                    icon={Calendar03Icon}
                    delta={overview?.bookings_delta}
                    caption="vs last month"
                />
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2 rounded-2xl gap-4">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-base font-semibold">Platform revenue</CardTitle>
                            <p className="text-xs text-muted-foreground mt-1">Last 6 months</p>
                        </div>
                        <p className="text-xl font-bold tracking-tight">GHS {totalRevenue.toLocaleString()}</p>
                    </CardHeader>
                    <CardContent>
                        <AreaChart data={revenueTrend ?? []} gradientId="admin-revenue" className="w-full h-28" />
                    </CardContent>
                </Card>
                <Card className="rounded-2xl gap-4">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">User growth</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarChart data={userGrowth ?? []} />
                    </CardContent>
                </Card>
            </div>

            {/* Approvals */}
            <VenueApprovalsCard />

            {/* Transactions */}
            <TransactionsCard title="Recent platform activity" transactions={bookingsToTransactions(recentBookings ?? [])} />
        </div>
    );
}

function VenueApprovalsCard() {
    const { data, isLoading } = useAdminVenues("draft", 1, 5);
    const { mutate: updateStatus, isPending } = useAdminUpdateVenueStatus();

    const items = data?.data ?? [];

    function handleApprove(id: string) {
        updateStatus(
            { id, status: "active" },
            {
                onSuccess: () => toast.success("Venue approved and listed."),
                onError: () => toast.error("Failed to approve venue."),
            }
        );
    }

    function handleDecline(id: string) {
        updateStatus(
            { id, status: "suspended" },
            {
                onSuccess: () => toast.success("Venue suspended."),
                onError: () => toast.error("Failed to update venue."),
            }
        );
    }

    return (
        <Card className="rounded-2xl p-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-4 border-b border-border flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base font-semibold">Venue approvals</CardTitle>
                {!!data?.total && (
                    <Badge variant="secondary" className="text-xs">
                        {data.total} pending
                    </Badge>
                )}
            </CardHeader>
            <div className="divide-y divide-border">
                {isLoading &&
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="px-5 py-4">
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ))}
                {!isLoading &&
                    items.map((venue) => (
                        <div key={venue.id} className="px-5 py-4 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{venue.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                    {[venue.city, venue.country].filter(Boolean).join(", ")} · Hosted by {venue.host_name}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <Button variant="outline" size="sm" disabled={isPending} onClick={() => handleDecline(venue.id)}>
                                    Decline
                                </Button>
                                <Button size="sm" disabled={isPending} onClick={() => handleApprove(venue.id)}>
                                    Approve
                                </Button>
                            </div>
                        </div>
                    ))}
                {!isLoading && items.length === 0 && (
                    <p className="px-5 py-8 text-center text-sm text-muted-foreground">No venues awaiting review.</p>
                )}
            </div>
        </Card>
    );
}
