"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getMyProfile,
    updateProfile,
    adminListUsers,
    adminUpdateUserRole,
    adminSetUserActive,
    adminDeleteUser,
} from "@/lib/services/users";
import { useAuthStore } from "@/store/auth-store";
import type { UpdateProfileRequest, UpdateUserRoleRequest, UpdateUserActiveRequest } from "@/types";

export function useMyProfile() {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["user", "profile"],
        queryFn: getMyProfile,
        enabled: !!user,
    });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    const { user, token, setAuth } = useAuthStore.getState();
    return useMutation({
        mutationFn: (data: UpdateProfileRequest) => updateProfile(data),
        onSuccess: (updated) => {
            queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
            if (user && token) {
                setAuth({ ...user, full_name: updated.full_name, phone: updated.phone }, token);
            }
        },
    });
}

export function useAdminUsers(role = "", page = 1, pageSize = 20) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["admin", "users", role, page, pageSize],
        queryFn: () => adminListUsers(role, page, pageSize),
        enabled: !!user && user.role === "admin",
    });
}

export function useAdminUpdateUserRole() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateUserRoleRequest }) => adminUpdateUserRole(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
    });
}

export function useAdminSetUserActive() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateUserActiveRequest }) => adminSetUserActive(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
    });
}

export function useAdminDeleteUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => adminDeleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
    });
}
