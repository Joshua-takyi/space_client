import type { ChartSeriesPoint } from "@/lib/mockup/dashboard";

interface AreaChartProps {
    data: ChartSeriesPoint[];
    gradientId: string;
    color?: string;
    className?: string;
}

const WIDTH = 320;
const HEIGHT = 110;

export function AreaChart({ data, gradientId, color = "var(--color-primary)", className }: AreaChartProps) {
    const values = data.map((d) => d.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const stepX = data.length > 1 ? WIDTH / (data.length - 1) : 0;

    const points = data.map((d, i) => {
        const x = i * stepX;
        const y = HEIGHT - ((d.value - min) / range) * (HEIGHT - 16) - 8;
        return [x, y] as const;
    });

    const linePath = points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
    const areaPath = `${linePath} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;

    return (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} preserveAspectRatio="none">
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={areaPath} fill={`url(#${gradientId})`} />
            <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
