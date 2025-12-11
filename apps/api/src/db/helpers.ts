// @ts-ignore
import IdGenerator from "auth0-id-generator";
import { SQL, sql } from "drizzle-orm";
import { text, timestamp, AnyPgColumn } from "drizzle-orm/pg-core";

export const timestamps = {
    created_at: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().$onUpdateFn(() => new Date()),
}

export function baseEntity(object: string, prefix: string) {
    return {
        id: text("id").primaryKey().unique().$defaultFn(() => new IdGenerator({ prefix }).get()),
        object: text("object").default(object).notNull(),
    };
}

export function base(object: string, prefix: string) {
    return {
        ...baseEntity(object, prefix),
        ...timestamps,
    };
}

// custom lower function
export function lower(column: AnyPgColumn): SQL<unknown> {
    if (["text", "varchar", "char", "string"].includes(column.dataType)) {
        return sql`lower(${column})`;
    }
    return sql`${column}`;
}
