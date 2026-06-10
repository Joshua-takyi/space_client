"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

interface AuthGuardProps {
    children: React.ReactNode;
    requiredRole?: "host" | "admin";
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
    const { user, token } = useAuthStore();
    const router = useRouter();
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
        // If already hydrated before this effect ran
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (useAuthStore.persist.hasHydrated()) setHydrated(true);
        return unsub;
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        if (!token || !user) {
            router.replace("/");
            return;
        }
        if (requiredRole && user.role !== requiredRole && user.role !== "admin") {
            router.replace("/");
        }
    }, [hydrated, user, token, router, requiredRole]);

    if (!hydrated) return null;
    if (!token || !user) return null;
    if (requiredRole && user.role !== requiredRole && user.role !== "admin") return null;

    return <>{children}</>;
}
