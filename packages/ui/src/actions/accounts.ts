"use server";

import { API_URL_V1 } from "@repo/utils/constants";
import { type AccountSchema } from "../schema/accounts";

export async function createAccount(account: AccountSchema) {
    try {
        const res = await fetch(API_URL_V1 + "/accounts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(account)
        });

        const data = await res.json();

        if (!res.ok) {
            return { success: false, status: res.status, data, error: data.error };
        }

        return { success: true, status: res.status, data: data as AccountSchema };
    } catch {
        return { success: false, status: 500 };
    }
}

export async function updateAccount(account: AccountSchema) {
    try {
        const res = await fetch(API_URL_V1 + `/accounts/${account.id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(account)
        });

        const data = await res.json();

        if (!res.ok) {
            return { success: false, status: res.status, error: data.error };
        }

        return { success: true, status: res.status, data: data as AccountSchema }
    } catch {
        return { success: false, status: 500 };
    }
}

export async function getAccount(id: string) {
    try {
        const res = await fetch(`${API_URL_V1}/accounts/${id}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await res.json();

        if (!res.ok) {
            return { ok: false, status: res.status, error: data.error };
        }

        return { ok: res.ok, status: res.status, data: data as AccountSchema };
    } catch {
        return { ok: false, status: 500 };
    }
}

export async function getAccounts(query?: string) {
    try {
        const res = await fetch(`${API_URL_V1}/accounts${query ? `?${query}` : ""}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
            return { ok: false, status: res.status, total_count: 0, data: [] };
        }

        const data = await res.json();

        return { ok: res.ok, status: res.status, total_count: Number(data.total_count), data: data.data as AccountSchema[] };
    } catch {
        return { ok: false, status: 500, total_count: 0, data: [] };
    }
}
