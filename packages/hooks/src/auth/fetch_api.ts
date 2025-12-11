"use server";

import { API_URL_V1 } from "@repo/utils/constants";
import type { SignUpSchema } from "@repo/ui/src/schema/signup";
import type { SignInSchema } from "@repo/ui/src/schema/signin";

export async function fetchTokens(refresh_token: string) {
    try {
        const res = await fetch(API_URL_V1 + "/auth/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                grant_type: "refresh_token",
                refresh_token,
            })
        });

        if (!res.ok) {
            return { ok: false, status: res.status };
        }

        const data = await res.json();

        return { ok: res.ok, status: res.status, token: data.token }
    } catch {
        return { ok: false, status: 500 };
    }
}

export async function fetchSignIn(credentials: SignInSchema) {
    try {
        const res = await fetch(API_URL_V1 + "/auth/signin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials)
        });

        const data = await res.json();

        if (!res.ok) {
            return { ok: false, status: res.status, ...data };
        }

        return { ok: res.ok, status: res.status, token: data.token, session: data.session };
    } catch {
        return { ok: false, status: 500 };
    }
}

export async function fetchSignUp(credentials: SignUpSchema) {
    try {
        const res = await fetch(API_URL_V1 + "/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials)
        });

        const data = await res.json();

        if (!res.ok) {
            return { ok: false, status: res.status, ...data };
        }

        return { ok: res.ok, status: res.status, ...data };
    } catch {
        return { ok: false, status: 500 };
    }
}

export async function fetchWhoAmI(token: string) {
    try {
        const res = await fetch(API_URL_V1 + "/auth/whoami", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        const data = await res.json();

        if (!res.ok) {
            return { ok: false, status: res.status, ...data };
        }

        return { ok: res.ok, status: res.status, data };
    } catch {
        return { ok: false, status: 500 };
    }
}
