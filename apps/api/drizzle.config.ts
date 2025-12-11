import { defineConfig } from "drizzle-kit";

export default defineConfig({
    // out: "./drizzle",
    out: "./migrations",
    schema: "./src/db/schema",
    // schema: "./src/db/schema/*",
    dialect: "postgresql",
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },

    // strict: true,
    // verbose: true,
});
