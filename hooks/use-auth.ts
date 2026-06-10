"use client";

import { useMutation } from "@tanstack/react-query";
import { login, register } from "@/lib/services/auth";
import { useAuthStore } from "@/store/auth-store";
import type { AuthResponse } from "@/types";

function persistAuthCookie(token: string) {
    document.cookie = `auth_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
}

function onAuthSuccess(data: AuthResponse, setAuth: ReturnType<typeof useAuthStore.getState>["setAuth"]) {
    setAuth(data.user, data.access_token);
    persistAuthCookie(data.access_token);
}

const authentication = {
    login: ["login"] as const,
    register: ["register"] as const,
};
export function useLogin() {
    const setAuth = useAuthStore((s) => s.setAuth);
    return useMutation({
        mutationKey: authentication.login,
        mutationFn: login,
        onSuccess: (data) => onAuthSuccess(data, setAuth),
    });
}

export function useRegister() {
    const setAuth = useAuthStore((s) => s.setAuth);

    return useMutation({
        mutationKey: authentication.register,
        mutationFn: register,
        onSuccess: (data) => onAuthSuccess(data, setAuth),
    });
}
