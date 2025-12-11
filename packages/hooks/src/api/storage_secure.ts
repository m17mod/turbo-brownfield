"use server";

import { cookies } from "next/headers";

export const set = async (key: string, value: string) => {
    (await cookies()).set(key, value, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", //for HTTPS only
        path: "/",
        sameSite: "strict"
    });
}

export const get = async (key: string): Promise<string | null> => {
    const value = (await cookies()).get(key);
    return value?.value ?? null;
}

export const remove = async (key: string) => {
    (await cookies()).delete(key);
}
