import express, { Request, Response, NextFunction } from "express";
import * as jwt from "../utils/jwt";
import db from "../db";
import { eq, InferSelectModel } from "drizzle-orm";
import { accounts, account_sessions, AccountStatus as status } from "../db/schema";
import { authMiddleware } from "../middlewares/auth";
import { hashPassword, comparePassword } from "../utils/helpers";
import { issueAccessToken, createRefreshToken } from "../services/auth";
import {
    EMAIL_ALREADY_EXISTS_ERROR,
    INVALID_TOKEN_ERROR,
    LOGIN_FAILURE_ERROR,
    PARAMETER_MISSING_ERROR,
    PHONE_ALREADY_EXISTS_ERROR,
    RESOURCE_MISSING_ERROR,
    SESSION_EXPIRED_ERROR
} from "../middlewares/error";

const router = express.Router();

// *** Create an account *** //
router.post('/auth/signup', async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { type = "standard", name, email, password, phone_code, phone_number } = req.body;

    if (!email || !password) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const passwordHash = await hashPassword(password);

        const account = await db.insert(accounts).values({
            type,
            name,
            email: email.toLowerCase(),
            password: passwordHash,
            phone_code,
            phone_number,
            status: status.ACTIVE,
        }).returning({
            id: accounts.id,
            type: accounts.type,
            name: accounts.name,
            email: accounts.email,
            phone_code: accounts.phone_code,
            phone_number: accounts.phone_number,
            status: accounts.status,
        });

        return void res.send(account);
    } catch (error: any) {
        if (error.cause?.constraint === "accounts_email_unique") {
            return next(EMAIL_ALREADY_EXISTS_ERROR());
        }
        if (error.cause?.constraint === "accounts_phone_code_phone_number_unique") {
            return next(PHONE_ALREADY_EXISTS_ERROR());
        }
        return next(error.cause || error);
    }
});

// *** Sign-in account *** //
router.post('/auth/signin', async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { provider = "email", email, password, scope="offline_access" } = req.body;

    if (!email || !password) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const account = await db.query.accounts.findFirst({ where: eq(accounts.email, email.toLowerCase()) });
        if (!account) {
            return next(LOGIN_FAILURE_ERROR())
        }

        const isPasswordCorrect = await comparePassword(password, account.password);
        if (!isPasswordCorrect) {
            return next(LOGIN_FAILURE_ERROR())
        }

        const { access_token } = await issueAccessToken(account);
        const { refresh_token } = await createRefreshToken(account);

        return void res.send({
            id: account.id,
            token: access_token,
            session: refresh_token,
            status: account.status,
        });
    } catch (error: any) {
        return next(error.cause || error);
    }
});

// *** Create access token *** //
router.post('/auth/token', async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { grant_type="refresh_token", refresh_token: refreshToken, scope="read write delete" } = req.body;

    if (!refreshToken) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const payload = await jwt.decode(refreshToken, String(process.env.JWT_SECRET_RT), { currentDate: new Date(0), requiredClaims: ["jti"] });

        const session = await db.query.account_sessions.findFirst({
            where: eq(account_sessions.jti, payload?.jti!),
            with: {
                account: true,
            },
        }) as InferSelectModel<typeof account_sessions> & { account: InferSelectModel<typeof accounts> };

        if (!session) {
            return next(RESOURCE_MISSING_ERROR("id", `No such session: ${refreshToken}`));
        }

        if (!session.account) {
            return next(RESOURCE_MISSING_ERROR("account_id", `No such account: ${session.account_id}`));
        }

        if (session.expires_at.getTime() < Date.now()) {
            await db.delete(account_sessions).where(eq(account_sessions.id, session.id));
            await db.update(account_sessions).set({ status: "deleted" }).where(eq(account_sessions.id, session.id));
            return next(SESSION_EXPIRED_ERROR());
        }

        const { access_token, expires_in } = await issueAccessToken(session.account);

        return void res.send({
            token_type: "Bearer",
            token: access_token,
            expires_in,
        });
    } catch (error: any) {
        if (error.code === "ERR_JWT_CLAIM_VALIDATION_FAILED" && error.claim === "scope") {
            return next(INVALID_TOKEN_ERROR());
        }
        return next(error);
    }
});

// *** Get user *** //
router.get('/auth/whoami', authMiddleware, async function(req: Request, res: Response, _next: NextFunction): Promise<void> {
    return void res.send(req.user);
});

export default router;
