"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface VenueDetailMapProps {
    lat: number;
    lng: number;
    name: string;
    address: string;
}

export function VenueDetailMap({ lat, lng, name, address }: VenueDetailMapProps) {
    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

    return (
        <div className="relative h-full w-full group">
            <MapContainer
                center={[lat, lng]}
                zoom={15}
                scrollWheelZoom={false}
                dragging={false}
                zoomControl={false}
                doubleClickZoom={false}
                touchZoom={false}
                keyboard={false}
                className="h-full w-full z-0"
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
                />
                <CircleMarker
                    center={[lat, lng]}
                    radius={13}
                    pathOptions={{
                        fillColor: "hsl(222 47% 11%)",
                        fillOpacity: 1,
                        color: "#ffffff",
                        weight: 3,
                    }}
                >
                    <Popup closeButton={false}>
                        <div className="min-w-[160px] p-1">
                            <p className="font-semibold text-sm leading-tight">{name}</p>
                            <p className="text-xs text-gray-500 mt-1">{address}</p>
                        </div>
                    </Popup>
                </CircleMarker>
            </MapContainer>

            {/* Transparent click overlay — opens Google Maps */}
            <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 z-10 flex items-end justify-end p-3 cursor-pointer"
                aria-label="Open in Google Maps"
            >
                <span className="flex items-center gap-1.5 bg-white/95 hover:bg-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-md border border-black/10 transition-opacity opacity-0 group-hover:opacity-100">
                    Open in Google Maps ↗
                </span>
            </a>
        </div>
    );
}
