import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowUp01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MetricDelta } from "@/lib/mockup/dashboard";

interface MetricCardProps {
    label: string;
    value: string;
    icon: IconSvgElement;
    delta?: MetricDelta;
    caption?: string;
}

export function MetricCard({ label, value, icon, delta, caption }: MetricCardProps) {
    return (
        <Card className="rounded-2xl p-5 gap-3">
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted-foreground">{label}</p>
                <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} />
                </div>
            </div>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            {(delta || caption) && (
                <div className="flex items-center gap-1.5 text-xs">
                    {delta && (
                        <span
                            className={cn(
                                "inline-flex items-center gap-0.5 font-medium",
                                delta.trend === "up" && "text-green-600 dark:text-green-400",
                                delta.trend === "down" && "text-red-600 dark:text-red-400",
                                delta.trend === "neutral" && "text-muted-foreground"
                            )}
                        >
                            {delta.trend !== "neutral" && (
                                <HugeiconsIcon
                                    icon={delta.trend === "up" ? ArrowUp01Icon : ArrowDown01Icon}
                                    size={12}
                                    strokeWidth={2.5}
                                />
                            )}
                            {delta.value}
                        </span>
                    )}
                    {caption && <span className="text-muted-foreground">{caption}</span>}
                </div>
            )}
        </Card>
    );
}
