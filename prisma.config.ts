// DEDOTTO.ai - Prisma Configuration
// Configured for Supabase PostgreSQL with connection pooling
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use DATABASE_URL for queries
    // For migrations with connection pooling, use: DATABASE_URL=$DIRECT_URL npx prisma migrate deploy
    url: process.env["DATABASE_URL"],
  },
});
