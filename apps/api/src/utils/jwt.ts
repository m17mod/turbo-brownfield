import * as jose from "jose";
import { JOSEError } from "jose/errors";
import { type StringValue } from "ms";

const alg = String(process.env.JWT_ALG);
const enc = String(process.env.JWT_ENC);

export async function encode(payload: IPayload, key: string, maxAge: StringValue | number): Promise<string> {
    const secret = jose.base64url.decode(key);

    return await new jose.EncryptJWT(payload as any)
        .setProtectedHeader({ alg, enc })
        .setIssuedAt()
        .setExpirationTime(maxAge)
        .encrypt(secret);
}

export async function decode(token: string, key: string, options?: jose.JWTDecryptOptions) {
    const secret = jose.base64url.decode(key);

    try {
        const { payload } = await jose.jwtDecrypt(token, secret, options);
        return payload as IPayload;
    } catch (error) {
        if (error instanceof JOSEError) {
            throw error;
        }
    }
}
