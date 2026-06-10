import type { DateTimeString, TransactionType, TransactionStatus } from "./shared.types";

export interface TransactionResponse {
  id: string;
  booking_id?: string;
  venue_id?: string;
  type: TransactionType;
  amount: number;
  currency: string;
  status: TransactionStatus;
  payment_reference?: string;
  paystack_ref?: string;
  paid_at?: DateTimeString;
  created_at: DateTimeString;
}

export interface InitializePaymentRequest {
  booking_id: string;
  callback_url?: string;
}

export interface InitializePaymentResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
  transaction_id: string;
}
