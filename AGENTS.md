# Agent Context (Codex/Claude)

## Project
- Cloudflare Workers app using Hono and TypeScript.
- Entry point: `src/index.ts`.

## Run/Deploy
- Install: `bun install`
- Dev: `bun run dev`
- Deploy: `bun run deploy`
- Types: `bun run cf-typegen`

## Implementation Notes
- Keep handlers small and explicit; prefer pure functions for logic.
- Validate all inputs (query/body/headers) before use.
- Return clear HTTP status codes and messages.
- Avoid hidden side effects; keep new code in `src/`.

## Security Notes
- Do not hardcode secrets or tokens in code or docs.
- Use Workers bindings for secrets (see `wrangler.jsonc`).
- Assume all external input is untrusted.
- Avoid `eval`, dynamic `Function`, or unsafe HTML building.
- Be cautious with CORS: allow only required origins.

## Project Context
- Refer to `SECURITY.md` for security requirements and sensitive-data handling.
- Refer to `TODO.md` for roadmap items and priorities.
