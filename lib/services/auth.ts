import { apiClient } from "@/lib/api/client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@/types";

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>("/api/v1/auth/login", data);
  return res.data;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>("/api/v1/auth/register", data);
  return res.data;
}
