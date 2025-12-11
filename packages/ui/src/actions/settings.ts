"use server";

import * as storage from "@repo/hooks/src/api/storage_secure";

const CURRENCY = String("currency");

export async function setCurrency(currency: string) {
    await storage.set(CURRENCY, currency);
}

export async function getCurrency() {
    return await storage.get(CURRENCY) || "USD";
}
