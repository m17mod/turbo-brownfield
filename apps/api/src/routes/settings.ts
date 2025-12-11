import express, { Request, Response, NextFunction } from "express";
import db from "../db";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { settings, type SettingInsert, type SettingSelect } from "../db/schema";
import {
    PARAMETER_MISSING_ERROR,
    RESOURCE_ALREADY_EXISTS,
    RESOURCE_MISSING_ERROR,
} from "../middlewares/error";
import { SET_OBJECT } from "../constants";
import { lower } from "../db/helpers";

const router = express.Router();

// *** Create an setting *** //
router.post('/settings', async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id, object, created_at, updated_at, ...body } = req.body as SettingInsert;

    if (!body.key || !body.value) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const [setting] = await db.insert(settings).values(body).returning();

        return void res.send(setting);
    } catch (error: any) {
        if (error.cause?.constraint === "settings_key_unique") {
            return next(RESOURCE_ALREADY_EXISTS<SettingInsert>(SET_OBJECT, "key"));
        }
        return next(error.cause || error);
    }
});

// *** Update an setting *** //
router.post('/settings/:set_id', async function(req, res, next) {
    const { set_id } = req.params;
    const { id, object, created_at, updated_at, ...body } = req.body as SettingInsert;

    if (!settings.key || !settings.value) {
        throw PARAMETER_MISSING_ERROR();
    }

    try {
        const [setting] = await db.update(settings).set(body).where(eq(settings.id, set_id)).returning();

        if (!setting) {
            return next(RESOURCE_MISSING_ERROR("id", `No such setting: ${set_id}`));
        }

        return void res.send(setting);
    } catch (error: any) {
        if (error.cause?.constraint === "settings_key_unique") {
            return next(RESOURCE_ALREADY_EXISTS<SettingInsert>(SET_OBJECT, "key"));
        }
        return next(error.cause || error);
    }
});

// *** Retrieve an setting *** //
router.get('/settings/:set_id', async function(req, res, next) {
    const { set_id } = req.params;

    try {
        const setting = await db.query.settings.findFirst({ where: eq(settings.id, set_id) });

        if (!setting) {
            return next(RESOURCE_MISSING_ERROR("id", `No such setting: ${set_id}`));
        }

        return void res.send(setting);
    } catch (error: any) {
        return next(error.cause || error);
    }
});

// *** List all setting *** //
router.get('/settings', async function(req, res, next) {
    const { limit=10, offset=0, order_by="asc", sort_by="name", key, image, status } = req.query as Filter<SettingSelect>;

    const filters = [
        key ? ilike(settings.key, `%${key}%`) : undefined,
    ].filter(Boolean);

    const column = lower((settings as any)[sort_by]);

    const results = await db.query.settings.findMany({
        where: and(...filters),
        extras: {
            totalCount: sql<number>`CAST(COUNT(*) OVER() AS INTEGER)`.as("total_count"),
        },
        ...(limit ? { limit: Number(limit) } : {}),
        ...(order_by ? { orderBy: order_by === "asc" ? [asc(column), asc(settings.id)] : [desc(column), desc(settings.id)] } : {}),
        ...(offset ? { offset: Number(offset)} : {}),
    });

    return void res.send({
        object: "list",
        url: "/v1"+req.url,
        total_count: results[0]?.totalCount || 0,
        data: results,
    });
});

// *** Delete setting *** //
router.delete('/settings/:set_id', async function(req, res, next) {
    const { set_id } = req.params;

    try {
        const [setting] = await db.delete(settings).where(eq(settings.id, set_id)).returning();

        if (!setting) {
            return next(RESOURCE_MISSING_ERROR("id", `No such setting: ${set_id}`));
        }

        return void res.send(setting);
    } catch (error: any) {
        return next(error.cause || error);
    }
});

export default router;
