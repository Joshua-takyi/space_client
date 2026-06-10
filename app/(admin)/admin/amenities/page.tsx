"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Edit01Icon, Delete01Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useAmenities, useDeleteAmenity } from "@/hooks";
import type { AmenityResponse } from "@/types";
import { AmenityFormDialog } from "@/components/admin/amenity-form-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAmenitiesPage() {
    const [page, setPage] = useState(1);
    const { data: result, isLoading } = useAmenities({ page, page_size: 20 });
    const amenities = result?.data;
    const totalPages = result?.total_pages ?? 1;
    const { mutate: remove } = useDeleteAmenity();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<AmenityResponse | undefined>(undefined);

    function openCreate() {
        setEditing(undefined);
        setDialogOpen(true);
    }

    function openEdit(amenity: AmenityResponse) {
        setEditing(amenity);
        setDialogOpen(true);
    }

    function handleDelete(amenity: AmenityResponse) {
        remove(amenity.id, {
            onSuccess: () => toast.success(`"${amenity.label}" deactivated`),
            onError: (err) => toast.error(err.message),
        });
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Amenities</h1>
                    <p className="text-muted-foreground text-sm mt-1">Manage amenities that hosts can attach to their venues.</p>
                </div>
                <Button onClick={openCreate} className="gap-2">
                    <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                    New amenity
                </Button>
            </div>

            {isLoading ? (
                <LoadingSkeleton />
            ) : !amenities?.length ? (
                <EmptyState onAdd={openCreate} />
            ) : (
                <>
                    <div className="rounded-xl border border-border overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Icon</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Label</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name (slug)</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {amenities.map((amenity) => (
                                    <AmenityRow
                                        key={amenity.id}
                                        amenity={amenity}
                                        onEdit={() => openEdit(amenity)}
                                        onDelete={() => handleDelete(amenity)}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-end gap-2 mt-4">
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                <HugeiconsIcon icon={ArrowLeft01Icon} size={14} strokeWidth={1.75} />
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={1.75} />
                            </Button>
                        </div>
                    )}
                </>
            )}

            <AmenityFormDialog open={dialogOpen} onOpenChange={setDialogOpen} amenity={editing} />
        </div>
    );
}

function AmenityRow({ amenity, onEdit, onDelete }: { amenity: AmenityResponse; onEdit: () => void; onDelete: () => void }) {
    return (
        <tr className="hover:bg-muted/30 transition-colors">
            <td className="px-4 py-3">
                {amenity.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={amenity.image_url} alt={amenity.label} className="size-8 rounded-lg object-cover border" />
                ) : (
                    <div className="size-8 rounded-lg bg-muted border flex items-center justify-center text-muted-foreground text-xs">—</div>
                )}
            </td>
            <td className="px-4 py-3 font-medium">{amenity.label}</td>
            <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{amenity.name}</td>
            <td className="px-4 py-3">
                <Badge variant={amenity.is_active ? "default" : "secondary"}>{amenity.is_active ? "Active" : "Inactive"}</Badge>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={onEdit} className="size-8">
                        <HugeiconsIcon icon={Edit01Icon} size={14} strokeWidth={1.75} />
                    </Button>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={onDelete}
                        className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                        <HugeiconsIcon icon={Delete01Icon} size={14} strokeWidth={1.75} />
                    </Button>
                </div>
            </td>
        </tr>
    );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
            <p className="text-sm font-medium">No amenities yet</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Add your first amenity to get started.</p>
            <Button onClick={onAdd} size="sm" className="gap-2">
                <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2} />
                New amenity
            </Button>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="rounded-xl border border-border overflow-hidden">
            <div className="border-b border-border bg-muted/40 px-4 py-3 grid grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-4 w-16" />
                ))}
            </div>
            {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="px-4 py-3 grid grid-cols-5 gap-4 items-center border-b last:border-0">
                    <Skeleton className="size-8 rounded-lg" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                    <Skeleton className="h-8 w-16 ml-auto" />
                </div>
            ))}
        </div>
    );
}
