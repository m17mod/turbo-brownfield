import express, { Request, Response, NextFunction } from "express";
import db from "../db";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { accounts, type AccountInsert, type AccountSelect } from "../db/schema";
import { lower } from "../db/helpers";
import {authMiddleware, authorize} from "../middlewares/auth";
import { ACCT_OBJECT } from "../constants";
import {
    PARAMETER_MISSING_ERROR,
    RESOURCE_ALREADY_EXISTS,
    RESOURCE_MISSING_ERROR,
} from "../middlewares/error";

const router = express.Router();

// *** Create an account *** //
router.post('/accounts', async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id, object, created_at, updated_at, ...body } = req.body as AccountInsert;

    if (!body.name) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const [account] = await db.insert(accounts).values(body).returning();

        return void res.send(account);
    } catch (error: any) {
        if (error.cause?.constraint === "accounts_email_unique") {
            return next(RESOURCE_ALREADY_EXISTS<AccountInsert>(ACCT_OBJECT, "email"));
        }
        return next(error.cause || error);
    }
});

// *** Update an account *** //
router.post('/accounts/:acct_id', async function(req, res, next) {
    const { acct_id } = req.params;
    const { id, object, created_at, updated_at, ...body } = req.body as AccountInsert;

    if (!accounts.name) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const [account] = await db.update(accounts).set(body).where(eq(accounts.id, acct_id)).returning();

        if (!account) {
            return next(RESOURCE_MISSING_ERROR("id", `No such account: ${acct_id}`));
        }

        return void res.send(account);
    } catch (error: any) {
        if (error.cause?.constraint === "accounts_email_unique") {
            return next(RESOURCE_ALREADY_EXISTS<AccountInsert>(ACCT_OBJECT, "email"));
        }
        return next(error.cause || error);
    }
});

// *** Retrieve an account *** //
router.get('/accounts/:acct_id', async function(req, res, next) {
    const { acct_id } = req.params;

    try {
        const account = await db.query.accounts.findFirst({ where: eq(accounts.id, acct_id) });

        if (!account) {
            return next(RESOURCE_MISSING_ERROR("id", `No such account: ${acct_id}`));
        }

        return void res.send(account);
    } catch (error: any) {
        return next(error.cause || error);
    }
});

// *** List all accounts *** //
router.get('/accounts', authMiddleware, authorize("admin"), async function(req, res, next) {
    const { limit=10, offset=0, order_by="asc", sort_by="email", email, name, image, status } = req.query as Filter<AccountSelect>;

    const filters = [
        status ? eq(accounts.status, status) : undefined,
        name ? ilike(accounts.name, `%${name}%`) : undefined,
        email ? ilike(accounts.email, `%${email}%`) : undefined,
    ].filter(Boolean);

    const column = lower((accounts as any)[sort_by]);

    const results = await db.query.accounts.findMany({
        where: and(...filters),
        extras: {
            totalCount: sql<number>`CAST(COUNT(*) OVER() AS INTEGER)`.as("total_count"),
        },
        ...(limit ? { limit: Number(limit) } : {}),
        ...(order_by ? { orderBy: order_by === "asc" ? [asc(column), asc(accounts.id)] : [desc(column), desc(accounts.id)] } : {}),
        ...(offset ? { offset: Number(offset)} : {}),
    });

    return void res.send({
        object: "list",
        url: "/v1"+req.url,
        total_count: results[0]?.totalCount || 0,
        data: results,
    });
});

// *** Delete account *** //
router.delete('/accounts/:acct_id', async function(req, res, next) {
    const { acct_id } = req.params;

    try {
        const [account] = await db.delete(accounts).where(eq(accounts.id, acct_id)).returning();

        if (!account) {
            return next(RESOURCE_MISSING_ERROR("id", `No such account: ${acct_id}`));
        }

        return void res.send(account);
    } catch (error: any) {
        return next(error.cause || error);
    }
});

export default router;
