"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { MockVenue } from "@/lib/mockup/data";

interface VenueMapProps {
  venues: MockVenue[];
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}

function FitBounds({ venues }: { venues: MockVenue[] }) {
  const map = useMap();

  useEffect(() => {
    const pts = venues.filter((v) => v.lat != null && v.lng != null);
    if (pts.length === 0) return;

    if (pts.length === 1) {
      map.setView([pts[0].lat!, pts[0].lng!], 13, { animate: true });
    } else {
      map.fitBounds(
        pts.map((v) => [v.lat!, v.lng!] as [number, number]),
        { padding: [60, 60], animate: true, maxZoom: 13 }
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venues]);

  return null;
}

export function VenueMap({ venues, hoveredId, onHover }: VenueMapProps) {
  const mappable = venues.filter((v) => v.lat != null && v.lng != null);

  return (
    <div className="flex-1 relative min-h-0">
      <MapContainer
        center={[5.0, 15.0]}
        zoom={4}
        scrollWheelZoom
        className="h-full w-full z-0"
        zoomControl
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
        />

        <FitBounds venues={mappable} />

        {mappable.map((venue) => {
          const active = hoveredId === venue.id;
          return (
            <CircleMarker
              key={venue.id}
              center={[venue.lat!, venue.lng!]}
              radius={active ? 14 : 9}
              pathOptions={{
                fillColor: active ? "#ef4444" : "hsl(222 47% 11%)",
                fillOpacity: active ? 1 : 0.9,
                color: "#ffffff",
                weight: active ? 2.5 : 2,
              }}
              eventHandlers={{
                mouseover: () => onHover(venue.id),
                mouseout: () => onHover(null),
              }}
            >
              <Popup closeButton={false} className="venue-popup">
                <div className="min-w-[180px] p-1">
                  <p className="font-semibold text-sm leading-tight">{venue.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {venue.city}, {venue.country}
                  </p>
                  <p className="text-xs font-semibold mt-1.5">
                    {venue.currency} {venue.price_per_hour.toLocaleString()}
                    <span className="font-normal text-gray-500"> / hr</span>
                  </p>
                  <a
                    href={`/venues/${venue.slug}`}
                    className="text-xs text-blue-600 hover:underline mt-2 block font-medium"
                  >
                    View venue →
                  </a>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {mappable.length === 0 && venues.length > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/60 z-10">
          <p className="text-sm text-muted-foreground bg-background px-4 py-2 rounded-lg shadow">
            No map pins available for current results
          </p>
        </div>
      )}
    </div>
  );
}
