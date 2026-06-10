"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
    value: number;
    onChange?: (value: number) => void;
    readonly?: boolean;
    size?: "sm" | "md" | "lg";
}

const sizes = { sm: "w-4 h-4", md: "w-5 h-5", lg: "w-7 h-7" };

export function StarRating({ value, onChange, readonly = false, size = "md" }: StarRatingProps) {
    const [hovered, setHovered] = useState(0);
    const active = hovered || value;

    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={readonly}
                    onClick={() => onChange?.(star)}
                    onMouseEnter={() => !readonly && setHovered(star)}
                    onMouseLeave={() => !readonly && setHovered(0)}
                    className={cn(
                        "transition-colors",
                        readonly ? "cursor-default" : "cursor-pointer",
                        sizes[size],
                    )}
                    aria-label={`${star} star${star !== 1 ? "s" : ""}`}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill={star <= active ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={1.5}
                        className={cn(
                            "w-full h-full",
                            star <= active ? "text-yellow-400" : "text-muted-foreground/40",
                        )}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                        />
                    </svg>
                </button>
            ))}
        </div>
    );
}

export function RatingSummary({ average, count }: { average: number; count: number }) {
    return (
        <div className="flex items-center gap-2">
            <StarRating value={Math.round(average)} readonly size="sm" />
            <span className="text-sm font-medium">{average > 0 ? average.toFixed(1) : "—"}</span>
            <span className="text-sm text-muted-foreground">({count} {count === 1 ? "review" : "reviews"})</span>
        </div>
    );
}
