import { cn } from "@/lib/utils";
import type { ChartSeriesPoint } from "@/lib/mockup/dashboard";

interface BarChartProps {
    data: ChartSeriesPoint[];
    barClassName?: string;
    className?: string;
}

export function BarChart({ data, barClassName, className }: BarChartProps) {
    const max = Math.max(...data.map((d) => d.value), 1);

    return (
        <div className={cn("flex items-end justify-between gap-2 h-28", className)}>
            {data.map((d) => (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full">
                    <div className="w-full flex-1 flex items-end rounded-md overflow-hidden bg-muted/60">
                        <div
                            className={cn("w-full rounded-md bg-primary", barClassName)}
                            style={{ height: `${Math.max((d.value / max) * 100, 4)}%` }}
                        />
                    </div>
                    <span className="text-[11px] text-muted-foreground">{d.label}</span>
                </div>
            ))}
        </div>
    );
}
