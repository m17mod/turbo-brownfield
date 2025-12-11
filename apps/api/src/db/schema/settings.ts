import { pgTable, text } from "drizzle-orm/pg-core";
import { SET_COLLECTION, SET_OBJECT, SET_PREFIX } from "../../constants";
import { base } from "../helpers";

export const settings = pgTable(SET_COLLECTION, {
    ...base(SET_OBJECT, SET_PREFIX),
    key: text("key").unique(),
    value: text("value"),
});

export type SettingInsert = typeof settings.$inferInsert;
export type SettingSelect = typeof settings.$inferSelect;
