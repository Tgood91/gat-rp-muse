import pg from "pg";
import { env } from "../env.js";
// Postgres: JSONB for street-log/coverage, first-class on Render/Railway/Fly.
export const pool = env.databaseUrl ? new pg.Pool({ connectionString: env.databaseUrl }) : null;
export async function query(sql: string, params: unknown[] = []) {
  if (!pool) throw new Error("DATABASE_URL not set (stub mode)");
  return pool.query(sql, params as never[]);
}
