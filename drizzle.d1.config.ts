import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle-d1",
  schema: "./src/db/d1/schema.ts",
  dialect: "sqlite",
  driver: "d1",
  dbCredentials: {
    wranglerConfigPath: "./wrangler.jsonc",
    dbName: "REPORTS_DB",
  },
});

