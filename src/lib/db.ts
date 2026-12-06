import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

// Postgres over HTTP (Neon). Created on first use so a build without the
// variable does not fail at import.
let client: NeonQueryFunction<false, false> | null = null;

export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client(strings, ...values) as Promise<Record<string, unknown>[]>;
}
