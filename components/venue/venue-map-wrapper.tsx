"use client";

import dynamic from "next/dynamic";

const VenueDetailMapInner = dynamic(
    () => import("@/components/venue/venue-detail-map").then((m) => m.VenueDetailMap),
    {
        ssr: false,
        loading: () => <div className="h-full w-full rounded-2xl bg-muted animate-pulse" />,
    }
);

interface VenueMapWrapperProps {
    lat: number;
    lng: number;
    name: string;
    address: string;
}

export function VenueMapWrapper(props: VenueMapWrapperProps) {
    return <VenueDetailMapInner {...props} />;
}
