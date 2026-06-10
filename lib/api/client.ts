/**
 * client.ts
 *
 * Axios-based HTTP client for use in Client Components and React Query hooks.
 * Reads the auth token from the Zustand auth store (localStorage-persisted).
 */

import axios from "axios";
import { useAuthStore } from "@/store/auth-store";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" },
});

// Attach Bearer token from the Zustand store on every request
apiClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Unwrap { data } envelope and normalise errors
apiClient.interceptors.response.use(
    (response) => {
        if (response.data && typeof response.data === "object" && "data" in response.data) {
            response.data = response.data.data;
        }
        return response;
    },
    (error) => {
        const message = error.response?.data?.error ?? error.message ?? "An unexpected error occurred";
        return Promise.reject(new Error(message));
    },
);
