"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAdminUsers, useAdminUpdateUserRole, useAdminSetUserActive, useAdminDeleteUser } from "@/hooks/use-user";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { UserRole } from "@/types";

const ROLE_COLORS: Record<UserRole, string> = {
    admin: "bg-purple-100 text-purple-700",
    host: "bg-blue-100 text-blue-700",
    user: "bg-slate-100 text-slate-600",
};

export default function AdminUsersPage() {
    const [roleFilter, setRoleFilter] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const { data, isLoading } = useAdminUsers(roleFilter, page, pageSize);
    const { mutate: updateRole, isPending: isUpdatingRole } = useAdminUpdateUserRole();
    const { mutate: setActive, isPending: isUpdatingActive } = useAdminSetUserActive();
    const { mutate: deleteUser, isPending: isDeleting } = useAdminDeleteUser();

    const users = data?.data ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.ceil(total / pageSize);
    const isMutating = isUpdatingRole || isUpdatingActive || isDeleting;

    function handleRoleChange(id: string, role: UserRole) {
        updateRole(
            { id, data: { role } },
            {
                onSuccess: () => toast.success(`Role updated to ${role}`),
                onError: () => toast.error("Failed to update role"),
            }
        );
    }

    function handleToggleActive(id: string, isActive: boolean) {
        setActive(
            { id, data: { is_active: !isActive } },
            {
                onSuccess: () => toast.success(!isActive ? "User activated" : "User suspended"),
                onError: () => toast.error("Failed to update user"),
            }
        );
    }

    function handleDelete(id: string) {
        if (!confirm("Delete this account? This cannot be undone.")) return;
        deleteUser(id, {
            onSuccess: () => toast.success("Account deleted"),
            onError: () => toast.error("Failed to delete account"),
        });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Users</h1>
                    <p className="text-muted-foreground text-sm mt-1">{total} total users</p>
                </div>

                <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v === "all" ? "" : v); setPage(1); }}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="All roles" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All roles</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="host">Host</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                </div>
            ) : users.length === 0 ? (
                <p className="text-muted-foreground text-sm py-12 text-center">No users found.</p>
            ) : (
                <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/30 border-b">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium">Name</th>
                                <th className="text-left px-4 py-3 font-medium">Email</th>
                                <th className="text-left px-4 py-3 font-medium">Role</th>
                                <th className="text-left px-4 py-3 font-medium">Status</th>
                                <th className="text-right px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {users.map((u) => (
                                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-4 py-3 font-medium truncate max-w-[200px]">{u.full_name}</td>
                                    <td className="px-4 py-3 text-muted-foreground truncate max-w-[220px]">{u.email}</td>
                                    <td className="px-4 py-3">
                                        <Select value={u.role} onValueChange={(v) => handleRoleChange(u.id, v as UserRole)}>
                                            <SelectTrigger className="w-28 h-8" disabled={isMutating}>
                                                <SelectValue>
                                                    <Badge className={`text-xs font-medium border-0 capitalize ${ROLE_COLORS[u.role]}`}>
                                                        {u.role}
                                                    </Badge>
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="user">User</SelectItem>
                                                <SelectItem value="host">Host</SelectItem>
                                                <SelectItem value="admin">Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            className={`text-xs font-medium border-0 ${
                                                u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                            }`}
                                        >
                                            {u.is_active ? "Active" : "Suspended"}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex gap-2 justify-end">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={isMutating}
                                                onClick={() => handleToggleActive(u.id, u.is_active)}
                                            >
                                                {u.is_active ? "Suspend" : "Activate"}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                disabled={isMutating}
                                                onClick={() => handleDelete(u.id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                            Previous
                        </Button>
                        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
