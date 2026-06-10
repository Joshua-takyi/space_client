import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MockTransaction } from "@/lib/mockup/dashboard";

const STATUS_STYLES: Record<MockTransaction["status"], string> = {
    success: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
    failed: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
    refunded: "bg-slate-100 text-slate-600 dark:bg-slate-900/20 dark:text-slate-400",
};

export function TransactionsCard({ title, transactions }: { title: string; transactions: MockTransaction[] }) {
    return (
        <Card className="rounded-2xl p-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-4 border-b border-border">
                <CardTitle className="text-base font-semibold">{title}</CardTitle>
            </CardHeader>
            <div className="divide-y divide-border">
                {transactions.map((t) => (
                    <div key={t.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                            <div
                                className={cn(
                                    "size-9 rounded-xl flex items-center justify-center shrink-0",
                                    t.type === "credit"
                                        ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                                        : "bg-slate-100 text-slate-600 dark:bg-slate-900/20 dark:text-slate-400"
                                )}
                            >
                                <HugeiconsIcon icon={t.type === "credit" ? ArrowDown01Icon : ArrowUp01Icon} size={14} strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{t.label}</p>
                                <p className="text-xs text-muted-foreground truncate">
                                    {t.subtitle} · {t.time}
                                </p>
                            </div>
                        </div>
                        <div className="text-right shrink-0">
                            <p className={cn("text-sm font-semibold", t.type === "credit" && "text-green-600 dark:text-green-400")}>
                                {t.type === "credit" ? "+" : "-"}
                                {t.currency} {t.amount.toLocaleString()}
                            </p>
                            <Badge className={cn("text-[10px] border-0 mt-1 capitalize", STATUS_STYLES[t.status])}>{t.status}</Badge>
                        </div>
                    </div>
                ))}
                {transactions.length === 0 && <p className="px-5 py-8 text-center text-sm text-muted-foreground">No transactions yet.</p>}
            </div>
        </Card>
    );
}
