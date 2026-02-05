import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle-d1",
  schema: "./src/db/d1/schema.ts",
  dialect: "sqlite",
  driver: "d1-http",
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? "",
    databaseId: process.env.REPORTS_DB_ID ?? "",
    token: process.env.CLOUDFLARE_API_TOKEN ?? "",
  },
});
