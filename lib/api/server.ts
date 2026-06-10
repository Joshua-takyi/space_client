/**
 * server.ts
 *
 * Server-side HTTP client for use in Next.js Server Components and Route Handlers.
 * Reads the `auth_token` cookie via `next/headers` — no localStorage, no Zustand.
 */

import { cookies } from "next/headers";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const AUTH_COOKIE_NAME = "auth_token";

// ─── Serialisable error thrown on non-2xx responses ──────────────────────────

export class ServerApiError extends Error {
    readonly status: number;
    readonly data: unknown;

    constructor({ message, status, data }: { message: string; status: number; data: unknown }) {
        super(message);
        this.name = "ServerApiError";
        this.status = status;
        this.data = data;
    }
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function getAuthHeaders(): Promise<HeadersInit> {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    return {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
    const url = new URL(path.startsWith("/") ? path.slice(1) : path, BASE_URL.endsWith("/") ? BASE_URL : BASE_URL + "/");

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
                url.searchParams.set(key, String(value));
            }
        });
    }

    return url.toString();
}

async function parseErrorMessage(response: Response): Promise<string> {
    try {
        const body = await response.json();
        return body.error ?? body.message ?? `Request failed with status ${response.status}`;
    } catch {
        return `Request failed with status ${response.status}`;
    }
}

async function request<T>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    options: {
        params?: Record<string, string | number | undefined>;
        body?: unknown;
    } = {},
): Promise<T> {
    const headers = await getAuthHeaders();
    const url = buildUrl(path, options.params);

    const response = await fetch(url, {
        method,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        // Opt out of Next.js fetch cache — responses are user-specific
        cache: "no-store",
    });

    if (!response.ok) {
        const message = await parseErrorMessage(response);
        const data = await response.json().catch(() => null);
        throw new ServerApiError({ message, status: response.status, data });
    }

    // Backend wraps success responses in { data: T }
    const json = await response.json();
    return (json.data ?? json) as T;
}

// ─── Public API surface ───────────────────────────────────────────────────────

const serverApi = {
    get: <T>(path: string, params?: Record<string, string | number | undefined>) => request<T>("GET", path, { params }),

    post: <T>(path: string, body?: unknown) => request<T>("POST", path, { body }),

    put: <T>(path: string, body?: unknown) => request<T>("PUT", path, { body }),

    patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, { body }),

    delete: <T>(path: string) => request<T>("DELETE", path),
};

export default serverApi;
