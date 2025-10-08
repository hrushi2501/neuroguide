// server/db.ts
import { Pool } from "pg";
import fs from "fs";
import path from "path";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL in environment (Replit Secret or .env)");
}

const pool = new Pool({
  connectionString,
  // optional: max, idleTimeoutMillis, etc.
});

// Helper to set session GUCs for a client
async function setSessionGucs(client: any) {
  const key = process.env.APP_ENCRYPTION_KEY;
  const currentUser = process.env.CURRENT_USER_ID ?? "";
  if (!key) throw new Error("APP_ENCRYPTION_KEY is not set in env");
  await client.query(`SET app.encryption_key = $1`, [key]);
  await client.query(`SET app.current_user = $1`, [currentUser]);
}

// Run the SQL file (migration)
export async function runMigrationFile(fileRelativePath = "../db/schema.sql") {
  const filePath = path.join(__dirname, fileRelativePath);
  const sql = fs.readFileSync(filePath, "utf8");
  const client = await pool.connect();
  try {
    await setSessionGucs(client);
    // split by $$? we will run as single query; if huge, consider using pg tools
    await client.query(sql);
    console.log("Migration succeeded.");
  } catch (err) {
    console.error("Migration failed:", err);
    throw err;
  } finally {
    client.release();
  }
}

export async function withClient<T>(fn: (client: any) => Promise<T>) {
  const client = await pool.connect();
  try {
    await setSessionGucs(client);
    return await fn(client);
  } finally {
    client.release();
  }
}

export default pool;
