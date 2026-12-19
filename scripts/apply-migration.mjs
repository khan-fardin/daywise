import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is not configured.");

const db = neon(databaseUrl);
const migration = await readFile(new URL("../migrations/0001_app_user_plans.sql", import.meta.url), "utf8");
for (const statement of migration.split(";").map((part) => part.trim()).filter(Boolean)) {
  await db.query(statement);
}

console.log("Applied migrations/0001_app_user_plans.sql successfully.");
