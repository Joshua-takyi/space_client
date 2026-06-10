import { apiClient } from "@/lib/api/client";
import type {
    InitializePaymentRequest,
    InitializePaymentResponse,
    TransactionResponse,
    PaginatedResponse,
    PaginationQuery,
} from "@/types";

export async function initializePayment(data: InitializePaymentRequest): Promise<InitializePaymentResponse> {
    const res = await apiClient.post<InitializePaymentResponse>("/api/v1/payments/initialize", data);
    return res.data;
}

export async function verifyPayment(reference: string): Promise<TransactionResponse> {
    const res = await apiClient.get<TransactionResponse>(`/api/v1/payments/verify/${reference}`);
    return res.data;
}

export async function listMyTransactions(params?: PaginationQuery): Promise<PaginatedResponse<TransactionResponse>> {
    const res = await apiClient.get<PaginatedResponse<TransactionResponse>>("/api/v1/payments/transactions", { params });
    return res.data;
}
