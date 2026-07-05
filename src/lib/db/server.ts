import { neon } from "@neondatabase/serverless";

type SqlClient = ReturnType<typeof neon>;

let sqlClient: SqlClient | null = null;

export function getDatabaseConfigError(): string | null {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return "Missing DATABASE_URL.";
  }

  try {
    const url = new URL(databaseUrl);

    if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
      return "DATABASE_URL must be a PostgreSQL connection string.";
    }
  } catch {
    return "DATABASE_URL is not a valid URL.";
  }

  return null;
}

export function getSql(): SqlClient {
  const configError = getDatabaseConfigError();

  if (configError) {
    throw new Error(configError);
  }

  if (!sqlClient) {
    sqlClient = neon(process.env.DATABASE_URL!);
  }

  return sqlClient;
}

type PostgresError = Error & {
  code?: string;
};

export function isPostgresError(error: unknown): error is PostgresError {
  return error instanceof Error && "code" in error;
}
