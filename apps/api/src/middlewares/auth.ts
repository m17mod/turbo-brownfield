import { Request, Response, NextFunction } from 'express';
import * as jwt from "../utils/jwt";
import {
    AUTHENTICATION_REQUIRED_ERROR,
    INSUFFICIENT_PERMISSIONS_ERROR,
    INVALID_TOKEN_ERROR,
    TOKEN_EXPIRED_ERROR
} from "./error";
import db from "../db";
import { eq } from "drizzle-orm";
import { accounts, AccountStatus as status } from "../db/schema";

// *** Auth middleware *** //
/**
 * **Important:** Response Interceptor is designed to detect error status [401] with the error code `token_expired`.
 * When this error occurs, it triggers the process to refresh the access-token `token` to maintain the user's
 * authenticated session.
 *
 * @example```TS
 * 401 - "jwt expired" (TokenExpiredError)
 * 401 - "invalid signature" (JsonWebTokenError)
 * 401 - "jwt not active" (NotBeforeError)
 * 403 - "No auth token"
 * ```
 */
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];  // Bearer <JWE>
    if (!token) {
        throw AUTHENTICATION_REQUIRED_ERROR();
    }

    try {
        const payload = await jwt.decode(token, String(process.env.JWT_SECRET_AT));

        const account = await db.query.accounts.findFirst({ where: eq(accounts.id, payload!.sub!) });

        if (!account) {
            return next(AUTHENTICATION_REQUIRED_ERROR());
        }

        if (account.status === status.INACTIVE || account.status === status.DELETED) {
            return next(AUTHENTICATION_REQUIRED_ERROR());
        }

        // req.user = payload;
        req.user = account;

        next();
    } catch (error: any) {
        // if (error instanceof Error) {
            if (error.code === "ERR_JWT_EXPIRED") {
                throw TOKEN_EXPIRED_ERROR();
            } else {
                throw INVALID_TOKEN_ERROR();
            }
        // }
    }
};

/**
 * Role-Based Access Control Middleware
 * @param allowedRoles - Array of roles or single role that can access the route
 * @param requireAll - If true, user must have ALL roles. If false, user needs ANY role
 */
export const authorize = (allowedRoles: string | string[], requireAll: boolean = false) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // Check if user is authenticated
        if (!req.user) {
            throw AUTHENTICATION_REQUIRED_ERROR();
        }

        // Convert to array if single role provided
        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        const userRoles = [(req?.user as any)?.type];

        // Check role authorization
        const hasRole = requireAll
            ? roles.every(role => userRoles.includes(role))  // User must have ALL roles
            : roles.some(role => userRoles.includes(role));  // User needs ANY role

        if (!hasRole) {
            throw INSUFFICIENT_PERMISSIONS_ERROR();
        }

        next();
    }
};
