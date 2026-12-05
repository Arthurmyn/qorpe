import { defineConfig } from "prisma/config";

// Migrations need a direct (non-pooled) connection when the host provides one (Neon/Vercel Postgres names below).
const url =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DIRECT_URL ??
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  "postgresql://postgres:postgres@localhost:5432/qorpe";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url },
});
