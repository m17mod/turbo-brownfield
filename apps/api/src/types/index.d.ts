interface String {
    capitalize(): string;
}

interface Filter<T> {
    limit?: number;
    offset?: number;
    order_by?: "asc" | "desc";
    sort_by?: keyof T;
    expand: string[];
    [key: string]: any;
}

interface IPayload {
    scope?: string,
    iss?: string,
    sub?: string,
    aud?: string | string[],
    exp?: number,
    iat?: number,
    nbf?: number,
    jti?: string,
    name?: string,
    given_name?: string,
    family_name?: string,
    gender?: string,
    birthdate?: string,
    email?: string,
    picture?: string,
    locale?: string,
    roles?: string[],
    /** Any other JWT Claim Set member. */
    [propName: string]: unknown,
}

declare global {
    declare module "express" {
        interface User {}

        interface Request {
            user?: User | undefined;
        }
    }
}
