import { relations } from "drizzle-orm";
import { boolean, jsonb, pgEnum, pgTable, text, unique, varchar } from "drizzle-orm/pg-core";
import { ACCT_COLLECTION, ACCT_OBJECT, ACCT_PREFIX, SESS_COLLECTION } from "../../constants";
import { account_sessions } from "./account_sessions";
import { base } from "../helpers";
import {Request, Response} from "express";
import router from "../../routes/accounts";

export enum AccountType {
    STANDARD = "standard",
    MERCHANT = "merchant",
    ADMIN = "admin",
}
export enum AccountStatus {
    PENDING = "pending",
    ACTIVE = "active",
    INACTIVE = "inactive",
    DELETED = "deleted",
}
export enum AccountGender {
    MALE = "male",
    FEMALE = "female",
}

export const accountStatusEnum = pgEnum("account.status", Object.values(AccountStatus) as [string, ...string[]]);
export const accountTypeEnum = pgEnum("account.type", Object.values(AccountType) as [string, ...string[]]);
export const accountGenderEnum = pgEnum("account.gender", Object.values(AccountGender) as [string, ...string[]]);

export const accounts = pgTable(ACCT_COLLECTION, {
    ...base(ACCT_OBJECT, ACCT_PREFIX),
    type: accountTypeEnum("type").notNull().default(AccountType.STANDARD),
    email: varchar("email", { length: 255 }).notNull().unique(),
    email_verified: boolean('email_verified').default(false),
    password: varchar("password", { length: 255 }).notNull(),
    phone_code: varchar("phone_code", { length: 10 }),
    phone_number: varchar("phone_number", { length: 20 }),
    phone_verified: boolean('phone_verified').default(false),
    picture: text("picture"),
    name: text("name"),
    gender: accountGenderEnum("gender"),
    dob: jsonb("dob").$type<{
        day: string;
        month: string;
        year: string;
    }>(),
    notification_id: text('notification_id'),
    subscription_id: text('subscription_id'),
    defaults: jsonb("defaults").$type<{
        currency?: string;
        locale?: string;
    }>(),
    status: accountStatusEnum("status").default(AccountStatus.PENDING).notNull(),
}, (table) => [
    unique("phone").on(table.phone_code, table.phone_number),
]);

export const accountsRelations = relations(accounts, ({ one, many }) => ({
    [SESS_COLLECTION]: many(account_sessions),
}));

export type AccountInsert = typeof accounts.$inferInsert;
export type AccountSelect = typeof accounts.$inferSelect;
