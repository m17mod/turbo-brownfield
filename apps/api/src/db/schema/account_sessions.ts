import { relations } from "drizzle-orm";
import { pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";
import { ACCT_OBJECT, SESS_COLLECTION, SESS_OBJECT, SESS_PREFIX } from "../../constants";
import { base } from "../helpers";

export const accountSessionsStatusEnum = pgEnum("account_session.status", ["pending", "active", "inactive", "deleted"]);

export const account_sessions = pgTable(SESS_COLLECTION, {
    ...base(SESS_OBJECT, SESS_PREFIX),
    jti: text("jti").notNull().unique(),
    account_id: text("account_id").notNull().references(() => accounts.id),
    canceled_at: timestamp("canceled_at", { mode: "date" }),
    expires_at: timestamp("expires_at", { mode: "date" }).notNull(),
    last_active_at: timestamp("last_active_at", { mode: "date" }).defaultNow().notNull(),

    status: accountSessionsStatusEnum("status").default("active").notNull(),
});

export const accountSessionsRelations = relations(account_sessions, ({ one }) => ({
    [ACCT_OBJECT]: one(accounts, { fields: [account_sessions.account_id], references: [accounts.id], relationName: ACCT_OBJECT }),
}));
