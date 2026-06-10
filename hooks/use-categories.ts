"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    listCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "@/lib/services/categories";
import type { CreateCategoryRequest, UpdateCategoryRequest, PaginationQuery } from "@/types";

export function useCategories(params?: PaginationQuery) {
    return useQuery({
        queryKey: ["categories", params],
        queryFn: () => listCategories(params),
    });
}

export function useCreateCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateCategoryRequest) => createCategory(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}

export function useUpdateCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
            updateCategory(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}

export function useDeleteCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteCategory(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}
