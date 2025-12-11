import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema";

const db = drizzle({ connection: process.env.DATABASE_URL!, ws, schema });

export default db;
