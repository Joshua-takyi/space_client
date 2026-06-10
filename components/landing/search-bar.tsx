"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    ArrowDown01Icon,
    Location01Icon,
    Search01Icon,
    SparklesIcon,
    Building01Icon,
} from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { CategoryResponse } from "@/types";

const EVENT_TYPES = [
    "Wedding & Reception",
    "Birthday Party",
    "Corporate Meeting",
    "Conference & Seminar",
    "Product Launch",
    "Team Building",
    "Concert & Live Show",
    "Photo & Film Shoot",
    "Baby Shower",
    "Graduation Celebration",
    "Networking Event",
    "Workshop & Training",
];

interface SearchBarProps {
    categories: CategoryResponse[];
}

interface DropdownFieldProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    icon: any;
    label: string;
    placeholder: string;
    value: string;
    options: string[];
    onChange: (val: string) => void;
}

function DropdownField({ icon, label, placeholder, value, options, onChange }: DropdownFieldProps) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button className="flex items-center gap-2.5 px-4 py-3 rounded-xl hover:bg-muted/60 transition-colors w-full text-left sm:min-w-[190px]">
                    <HugeiconsIcon icon={icon} size={18} className="text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">
                            {label}
                        </p>
                        <p className={cn("text-sm truncate mt-0.5", value ? "text-foreground font-medium" : "text-muted-foreground")}>
                            {value || placeholder}
                        </p>
                    </div>
                    <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={14}
                        className={cn(
                            "text-muted-foreground transition-transform duration-200 shrink-0",
                            open && "rotate-180"
                        )}
                    />
                </button>
            </PopoverTrigger>

            <PopoverContent align="start" className="w-64 p-2 gap-0">
                <div className="flex flex-col max-h-[300px] overflow-y-auto">
                    {value && (
                        <button
                            onClick={() => { onChange(""); setOpen(false); }}
                            className="text-left px-3 py-2 text-xs text-muted-foreground rounded-xl hover:bg-muted transition-colors mb-1 border-b border-border pb-2"
                        >
                            Clear selection
                        </button>
                    )}
                    {options.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => { onChange(opt); setOpen(false); }}
                            className={cn(
                                "text-left px-3 py-2.5 text-sm rounded-xl transition-colors",
                                value === opt
                                    ? "bg-primary text-primary-foreground font-medium"
                                    : "hover:bg-muted text-foreground"
                            )}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

export function SearchBar({ categories }: SearchBarProps) {
    const router = useRouter();
    const [eventType, setEventType] = useState("");
    const [spaceType, setSpaceType] = useState("");
    const [city, setCity] = useState("");

    const spaceOptions = categories.map((c) => c.label || c.name);

    function handleSearch() {
        const params = new URLSearchParams();
        if (city.trim()) params.set("city", city.trim());
        if (eventType) params.set("event_type", eventType);
        const matched = categories.find((c) => (c.label || c.name) === spaceType);
        if (matched) params.set("category", matched.name);
        router.push(`/venues?${params.toString()}`);
    }

    return (
        <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl shadow-black/40 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center p-2 gap-1 sm:gap-0">

                {/* Event type */}
                <DropdownField
                    icon={SparklesIcon}
                    label="Event type"
                    placeholder="What's the occasion?"
                    value={eventType}
                    options={EVENT_TYPES}
                    onChange={setEventType}
                />

                <div className="hidden sm:block w-px bg-border/70 self-stretch my-2" />

                {/* Space type */}
                <DropdownField
                    icon={Building01Icon}
                    label="Space type"
                    placeholder={spaceOptions.length ? "Type of space" : "Any space"}
                    value={spaceType}
                    options={spaceOptions}
                    onChange={setSpaceType}
                />

                <div className="hidden sm:block w-px bg-border/70 self-stretch my-2" />

                {/* City */}
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl hover:bg-muted/60 transition-colors sm:flex-1">
                    <HugeiconsIcon icon={Location01Icon} size={18} className="text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">City</p>
                        <input
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Search by city"
                            className="w-full bg-transparent border-0 p-0 outline-none text-sm text-foreground placeholder:text-muted-foreground mt-0.5"
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                    </div>
                </div>

                {/* Search button */}
                <button
                    onClick={handleSearch}
                    className="flex items-center justify-center gap-2 bg-[#31D843] hover:bg-[#26c038] active:scale-95 text-white font-semibold text-sm px-6 py-3.5 rounded-xl shrink-0 transition-all"
                >
                    <HugeiconsIcon icon={Search01Icon} size={16} />
                    <span className="hidden sm:inline">Search</span>
                    <span className="sm:hidden">Find Venues</span>
                </button>
            </div>
        </div>
    );
}
