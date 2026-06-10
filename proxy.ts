import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/types/shared.types";

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "change-me-in-production");

interface TokenPayload {
    user_id: string;
    email: string;
    role: UserRole;
}

async function verifyToken(token: string): Promise<TokenPayload | null> {
    try {
        const { payload } = await jwtVerify(token, secret);
        return payload as unknown as TokenPayload;
    } catch {
        return null;
    }
}

function redirectToHome(request: NextRequest) {
    return NextResponse.redirect(new URL("/", request.url));
}

export async function proxy(request: NextRequest) {
    const token = request.cookies.get("auth_token")?.value;
    const { pathname } = request.nextUrl;

    // No token → deny all protected routes immediately
    if (!token) {
        return redirectToHome(request);
    }

    const payload = await verifyToken(token);

    // Invalid / expired token → treat as unauthenticated
    if (!payload) {
        return redirectToHome(request);
    }

    // /admin/* — admin only
    if (pathname.startsWith("/admin") && payload.role !== "admin") {
        return redirectToHome(request);
    }

    // /host/* — admin or host
    if (pathname.startsWith("/host") && payload.role !== "admin" && payload.role !== "host") {
        return redirectToHome(request);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/host/:path*"],
};
