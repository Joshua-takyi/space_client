"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { initializePayment, verifyPayment, listMyTransactions } from "@/lib/services/payments";
import { useAuthStore } from "@/store/auth-store";
import type { InitializePaymentRequest, PaginationQuery } from "@/types";

export function useInitializePayment() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: InitializePaymentRequest) => initializePayment(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
        },
    });
}

export function useVerifyPayment() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (reference: string) => verifyPayment(reference),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
        },
    });
}

export function useMyTransactions(params?: PaginationQuery) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["transactions", "my", params],
        queryFn: () => listMyTransactions(params),
        enabled: !!user,
    });
}
