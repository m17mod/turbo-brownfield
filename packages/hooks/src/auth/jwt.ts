"use server";

import * as jose from "node-jose";

const alg = "dir";
const enc = "A256CBC-HS512";

// *** JWE *** //
export async function decode(token: string) {
    const key = await jose.JWK.asKey({ kty: "oct", alg, enc, k: process.env.JWT_SECRET });
    const result = await jose.JWE.createDecrypt(key).decrypt(token);
    return JSON.parse(result.payload.toString()) as IPayload;
}

export async function ok(token: string) {
    try {
        const key = await jose.JWK.asKey({ kty: "oct", alg, enc, k: process.env.JWT_SECRET });
        await jose.JWE.createDecrypt(key).decrypt(token);
        return true;
    } catch {
        return false;
    }
}
