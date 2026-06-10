"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useDebounce } from "use-debounce";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Cancel01Icon, Location01Icon, Navigation03Icon } from "@hugeicons/core-free-icons";

// Leaflet default PNG icons break under Next.js bundling — use a CSS circle instead
const PIN_ICON = L.divIcon({
    html: `<div style="
        width:20px;height:20px;border-radius:50%;
        background:hsl(var(--primary,79 70% 54%));
        border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.35)
    "></div>`,
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
});

// ── Types ────────────────────────────────────────────────────────────────────

export interface Coords {
    lat: number;
    lng: number;
}

interface NominatimResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

export interface LocationPickerProps {
    value: Coords | null;
    onChange: (coords: Coords | null) => void;
}

const DEFAULT_CENTER: [number, number] = [5.6037, -0.187]; // Accra, Ghana
const DEFAULT_ZOOM = 12;

// ── Coordinate parsers ────────────────────────────────────────────────────────

/**
 * Tries to extract coordinates from a Google Maps URL or a raw "lat, lng" string.
 * Handles the most common share-link formats:
 *   https://www.google.com/maps/@5.6037,-0.187,15z
 *   https://www.google.com/maps/place/Name/@5.6037,-0.187,15z
 *   https://www.google.com/maps?q=5.6037,-0.187
 *   https://maps.app.goo.gl/...?q=5.6037,-0.187  (expanded)
 *   5.6037, -0.187   (plain pair)
 */
function parseCoords(input: string): Coords | null {
    const s = input.trim();

    // Google Maps @lat,lng pattern (most common share URL)
    const atMatch = s.match(/@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/);
    if (atMatch) {
        const lat = parseFloat(atMatch[1]);
        const lng = parseFloat(atMatch[2]);
        if (isValidCoords(lat, lng)) return { lat, lng };
    }

    // ?q=lat,lng  or  &q=lat,lng
    const qMatch = s.match(/[?&]q=(-?\d{1,3}\.?\d*)[,+](-?\d{1,3}\.?\d*)/i);
    if (qMatch) {
        const lat = parseFloat(qMatch[1]);
        const lng = parseFloat(qMatch[2]);
        if (isValidCoords(lat, lng)) return { lat, lng };
    }

    // Plain "lat, lng" or "lat,lng"
    const plainMatch = s.match(/^(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
    if (plainMatch) {
        const lat = parseFloat(plainMatch[1]);
        const lng = parseFloat(plainMatch[2]);
        if (isValidCoords(lat, lng)) return { lat, lng };
    }

    return null;
}

function isValidCoords(lat: number, lng: number): boolean {
    return (
        !isNaN(lat) && !isNaN(lng) &&
        lat >= -90 && lat <= 90 &&
        lng >= -180 && lng <= 180
    );
}

// ── Component ────────────────────────────────────────────────────────────────

export function LocationPicker({ value, onChange }: LocationPickerProps) {
    const [query, setQuery] = useState("");
    const [debouncedQuery] = useDebounce(query, 450);
    const [results, setResults] = useState<NominatimResult[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [searching, setSearching] = useState(false);
    const [locating, setLocating] = useState(false);
    const [panTarget, setPanTarget] = useState<[number, number] | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // ── Nominatim search ──
    useEffect(() => {
        if (debouncedQuery.length < 2) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setResults([]);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setShowResults(false);
            return;
        }
        // Don't search if the query looks like a URL or coordinate pair —
        // those are handled by the paste handler instead.
        if (debouncedQuery.startsWith("http") || /^-?\d/.test(debouncedQuery)) return;

        const ctrl = new AbortController();
        setSearching(true);

        const url = new URL("https://nominatim.openstreetmap.org/search");
        url.searchParams.set("q", debouncedQuery);
        url.searchParams.set("format", "json");
        url.searchParams.set("limit", "5");

        fetch(url.toString(), {
            headers: { "Accept-Language": "en" },
            signal: ctrl.signal,
        })
            .then((r) => r.json())
            .then((data: NominatimResult[]) => {
                setResults(data);
                setShowResults(data.length > 0);
            })
            .catch(() => {})
            .finally(() => setSearching(false));

        return () => ctrl.abort();
    }, [debouncedQuery]);

    // Close dropdown on outside click
    useEffect(() => {
        function handler(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setShowResults(false);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // ── Paste handler — catches Google Maps links & raw coords ──
    function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
        const text = e.clipboardData.getData("text");
        const coords = parseCoords(text);
        if (coords) {
            e.preventDefault();
            applyCoords(coords, `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
            toast.success("Coordinates detected from your link.");
        }
        // Otherwise let the text paste normally so the user can still type/search
    }

    // ── Use device GPS ──
    function useCurrentLocation() {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser.");
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords: { latitude, longitude } }) => {
                applyCoords(
                    { lat: latitude, lng: longitude },
                    `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
                );
                setLocating(false);
                toast.success("Current location detected.");
            },
            () => {
                toast.error("Location access denied. Check your browser permissions.");
                setLocating(false);
            },
            { timeout: 12000, enableHighAccuracy: true }
        );
    }

    function applyCoords(coords: Coords, label: string) {
        onChange(coords);
        setPanTarget([coords.lat, coords.lng]);
        setQuery(label);
        setShowResults(false);
        setResults([]);
    }

    function selectResult(r: NominatimResult) {
        const lat = parseFloat(r.lat);
        const lng = parseFloat(r.lon);
        applyCoords({ lat, lng }, r.display_name.split(",").slice(0, 2).join(", "));
    }

    function clearPin() {
        onChange(null);
        setQuery("");
        setPanTarget(null);
    }

    const mapCenter: [number, number] = value ? [value.lat, value.lng] : DEFAULT_CENTER;

    return (
        <div className="space-y-2.5">
            {/* ── Input row ── */}
            <div ref={wrapperRef} className="relative">
                <div className="flex gap-2">
                    {/* Search / paste input */}
                    <div className="relative flex-1 flex items-center">
                        <HugeiconsIcon
                            icon={Search01Icon}
                            size={15}
                            strokeWidth={1.75}
                            className="absolute left-3 text-muted-foreground pointer-events-none"
                        />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onPaste={handlePaste}
                            onFocus={() => results.length > 0 && setShowResults(true)}
                            placeholder="Search or paste a Google Maps link…"
                            className="w-full pl-9 pr-8 h-9 rounded-lg border border-input bg-input/30 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring placeholder:text-muted-foreground transition-shadow"
                        />
                        {query && (
                            <button
                                type="button"
                                tabIndex={-1}
                                onClick={() => { setQuery(""); setResults([]); setShowResults(false); }}
                                className="absolute right-2.5 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} />
                            </button>
                        )}
                    </div>

                    {/* Use my location button */}
                    <button
                        type="button"
                        onClick={useCurrentLocation}
                        disabled={locating}
                        title="Use my current location"
                        className="shrink-0 h-9 px-3 rounded-lg border border-input bg-input/30 hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 text-sm"
                    >
                        <HugeiconsIcon
                            icon={Navigation03Icon}
                            size={15}
                            strokeWidth={1.75}
                            className={locating ? "animate-spin" : ""}
                        />
                        <span className="hidden sm:inline">{locating ? "Locating…" : "My location"}</span>
                    </button>
                </div>

                {/* Hint */}
                <p className="text-[11px] text-muted-foreground mt-1.5 ml-0.5">
                    Tip: open your venue in Google Maps → Share → Copy link, then paste it above.
                </p>

                {/* Results dropdown */}
                {showResults && (
                    <ul className="absolute z-9999 top-9 mt-1 w-[calc(100%-3.25rem)] bg-popover border rounded-xl shadow-xl overflow-hidden">
                        {results.map((r) => (
                            <li key={r.place_id}>
                                <button
                                    type="button"
                                    onMouseDown={(e) => { e.preventDefault(); selectResult(r); }}
                                    className="w-full flex items-start gap-2.5 px-3 py-2.5 text-sm hover:bg-muted/60 transition-colors text-left"
                                >
                                    <HugeiconsIcon
                                        icon={Location01Icon}
                                        size={14}
                                        strokeWidth={1.75}
                                        className="shrink-0 mt-0.5 text-muted-foreground"
                                    />
                                    <span className="line-clamp-2 leading-snug">{r.display_name}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* ── Map ── */}
            <div className="relative rounded-xl overflow-hidden border h-[280px]">
                <MapContainer
                    center={mapCenter}
                    zoom={DEFAULT_ZOOM}
                    className="h-full w-full"
                    zoomControl
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <ClickHandler onChange={onChange} />
                    {panTarget && <PanTo coords={panTarget} />}
                    {value && <Marker position={[value.lat, value.lng]} icon={PIN_ICON} />}
                </MapContainer>

                <p className="absolute bottom-2 left-1/2 -translate-x-1/2 z-400 text-[11px] bg-black/50 text-white px-2.5 py-1 rounded-full pointer-events-none whitespace-nowrap select-none">
                    Or click directly on the map
                </p>
            </div>

            {/* ── Coords readout ── */}
            {value ? (
                <div className="flex items-center justify-between rounded-lg bg-muted/50 border px-3 py-2">
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon icon={Location01Icon} size={13} strokeWidth={1.75} className="text-primary shrink-0" />
                        <span className="text-xs font-mono text-muted-foreground">
                            {value.lat.toFixed(6)},&nbsp;{value.lng.toFixed(6)}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={clearPin}
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                        Clear pin
                    </button>
                </div>
            ) : (
                <p className="text-xs text-muted-foreground">No coordinates set — the map pin is optional.</p>
            )}
        </div>
    );
}

// ── Map-internal helpers ──────────────────────────────────────────────────────

function ClickHandler({ onChange }: { onChange: (c: Coords) => void }) {
    useMapEvents({
        click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }),
    });
    return null;
}

function PanTo({ coords }: { coords: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(coords, 15, { animate: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [coords]);
    return null;
}
