import { Pool } from "pg";
import "dotenv/config";

let sharedPool: Pool | null = null;

export function getPostgresPool(): Pool {
  if (sharedPool) return sharedPool;
  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error("POSTGRES_URL environment variable is not set.");
  }
  sharedPool = new Pool({ connectionString });
  return sharedPool;
}

export async function withClient<T>(handler: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  const pool = getPostgresPool();
  const client = await pool.connect();
  try {
    const result = await handler(client);
    return result;
  } finally {
    client.release();
  }
}


