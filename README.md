```txt
bun install
bun run dev
```

```txt
bun run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
bun run cf-typegen
```

## Reports (D1 + R2)

This project implements 4 structured reporting forms:

1. Victim / Killed
2. Detained / Missing
3. Perpetrator Identification
4. Witness Testimony

### Routes

- API (multipart): `POST /api/reports/victims`, `POST /api/reports/detentions`, `POST /api/reports/perpetrators`, `POST /api/reports/witnesses`

Files are uploaded to R2 (`REPORTS_BUCKET`) and the resulting R2 object keys are stored in D1 (`REPORTS_DB`) inside `evidence_json`.

The UI lives in `pablo-web/` (route: `GET /submit`) and proxies form submissions to this API.

### Bindings

Bindings live in `pablo/wrangler.jsonc`:

- D1: `REPORTS_DB` (already set to your D1 database id)
- R2: `REPORTS_BUCKET` (bucket name: `pablo`)
- Encryption: `REPORTS_ENCRYPTION_KEY` (required only when “family contact info” is provided)

Create the R2 bucket if needed:

```txt
wrangler r2 bucket create pablo
```

Generate a 32-byte base64 key (AES-GCM) and set it as a secret/var:

```txt
openssl rand -base64 32
```

### Apply D1 Schema

The D1 schema SQL is in `pablo/drizzle-d1/0000_init_reports.sql`.

Apply it:

```txt
wrangler d1 execute pablo_reports --file ./drizzle-d1/0000_init_reports.sql

To execute on your remote database, add a --remote flag to your wrangler command.
```

If your D1 database name is different in Cloudflare, use that name instead of `pablo_reports`.

To create the D1 database (if you haven't already):

```txt
wrangler d1 create pablo_reports
```

To query db:

```txt
wrangler d1 execute pablo_reports --local --command "SELECT * FROM witness_testimonies;" --json
wrangler d1 execute pablo_reports --remote --command "SELECT * FROM witness_testimonies;" --json
```

locally run d1-studio

```txt
npm install -g d1s

npx d1s

```

## Type Generation

Pass the `CloudflareBindings` as generics when instantiating `Hono` (optional):

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>();
```
