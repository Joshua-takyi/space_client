"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { categorySchema, type CategoryFormValues } from "@/lib/validators/admin";
import { useCreateCategory, useUpdateCategory } from "@/hooks";
import type { CategoryResponse } from "@/types";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface CategoryFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    category?: CategoryResponse;
}

export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
    const isEdit = !!category;
    const { mutate: create, isPending: creating } = useCreateCategory();
    const { mutate: update, isPending: updating } = useUpdateCategory();
    const isPending = creating || updating;

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: { name: "", label: "", is_active: true },
    });

    useEffect(() => {
        if (open) {
            form.reset(
                category ? { name: category.name, label: category.label, is_active: category.is_active } : { name: "", label: "", is_active: true },
            );
        }
    }, [open, category, form]);

    function onSubmit(values: CategoryFormValues) {
        if (isEdit) {
            update(
                { id: category.id, data: values },
                {
                    onSuccess: () => {
                        toast.success("Category updated");
                        onOpenChange(false);
                    },
                    onError: (err) => toast.error(err.message),
                },
            );
        } else {
            create(
                { name: values.name, label: values.label },
                {
                    onSuccess: () => {
                        toast.success("Category created");
                        onOpenChange(false);
                    },
                    onError: (err) => toast.error(err.message),
                },
            );
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Edit category" : "New category"}</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Name <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="conference_room" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="label"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Label <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="Conference Room" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {isEdit && (
                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <FormItem className="flex items-center justify-between rounded-lg border px-4 py-3">
                                        <FormLabel className="mb-0 cursor-pointer">Active</FormLabel>
                                        <FormControl>
                                            <Switch checked={field.value ?? true} onCheckedChange={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isPending} className="min-w-24">
                                {isPending ? "Saving…" : isEdit ? "Save changes" : "Create"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
