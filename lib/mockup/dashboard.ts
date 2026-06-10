// Mock data for the host & admin dashboards.

export interface ChartSeriesPoint {
  label: string;
  value: number;
}

export interface MockTransaction {
  id: string;
  label: string;
  subtitle: string;
  amount: number;
  currency: string;
  status: "success" | "pending" | "failed" | "refunded";
  time: string;
  type: "credit" | "debit";
}

export interface MetricDelta {
  value: string;
  trend: "up" | "down" | "neutral";
}
