import { drizzle } from "drizzle-orm/libsql";

import * as schema from "./schema";

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const db = drizzle({
  connection: {
    url: requiredEnv("TURSO_URL"),
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
