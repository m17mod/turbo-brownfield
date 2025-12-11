import ms, { type StringValue } from "ms";
import * as jwt from "../utils/jwt";
import db from "../db";
import { account_sessions } from "../db/schema";

// *** Create access token *** //
export async function issueAccessToken(account: any, expiresIn: StringValue | number = "15m", scope: string = "read write delete") {
    const payload: IPayload = {
        // typ: "token",
        scope,
        iss: process.env.AUTH_URL,
        aud: process.env.API_URL,
        sub: account.id,
        // iat: Math.floor(Date.now() / 1000),
    };

    const token = await jwt.encode(payload, String(process.env.JWT_SECRET_AT), expiresIn);

    return {
        access_token: token,
        expires_in: typeof expiresIn === "number" ? expiresIn : ms(expiresIn),
    };
}

// *** Create refresh token *** //
export async function createRefreshToken(account: any, expiresIn: StringValue /*| number*/ = "90d") {
    const jti = crypto.randomUUID();

    const payload: IPayload = {
        // typ: "session",
        iss: process.env.AUTH_URL,
        aud: process.env.AUTH_URL,
        jti,
        sub: account.id,
        email: account.email,
        roles: [account.type],
    };

    const session = await jwt.encode(payload, String(process.env.JWT_SECRET_RT), expiresIn);

    await db.insert(account_sessions).values({
        account_id: payload.sub!,
        jti,
        expires_at: new Date(Date.now() + ms(expiresIn)),
    });

    return {
        refresh_token: session,
        jti,
    };
}
