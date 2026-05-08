<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:payload-integration-rules -->

# Payload CMS v3 + Next.js 16 Integration Rules

This project uses Payload CMS v3.84.1 with Next.js 16.2.6 (Turbopack), SQLite, and Lexical editor.
When editing Payload-related files, ALWAYS follow these rules to avoid recurring import/tooling errors.

## Node Version

Use **Node.js v22** (matches the project's `.mise.toml`). Node v24+ and v25+ both fail with
`ERR_REQUIRE_ASYNC_MODULE` when Payload's CLI uses `require()` on an ESM graph with top-level await
(triggered by plugins like `@payloadcms/plugin-import-export`, and also by tsx's CJS interop on v24+).

This project uses `mise`:

```
eval "$(mise activate bash)"  # then run commands
```

## Import Extensions (CRITICAL)

Use **`.ts` extensions** in all TypeScript imports. This satisfies both Turbopack and `payload generate:types --disable-transpile`.

Turbopack does NOT resolve `.js` → `.ts`. But it DOES handle `.ts` extensions directly.
The `tsconfig.json` requires `allowImportingTsExtensions: true` for this.

```
import { Users } from "./collections/Users.ts"      // ✓ CORRECT (both Turbopack + payload CLI)
import { Users } from "./collections/Users.js"       // ✗ WILL FAIL with "Module not found" in Turbopack
import { Users } from "./collections/Users"          // ✗ WILL FAIL in payload generate:types (tsx needs extensions)
```

The `.js` extension in `app/(payload)/layout.tsx` line `import { importMap } from "./admin/importMap.js"` is OK — that file actually IS a `.js` file.

## Route Handlers — Must Pass Config

Payload's REST exports from `@payloadcms/next/routes` are factory functions. Always call them with `config`:

```
// ✓ CORRECT
export const GET = REST_GET(config)
export const POST = REST_POST(config)

// ✗ WILL FAIL at runtime ("No response returned… received 'function'")
export const GET = REST_GET
```

## `payload generate:types` — Use `--disable-transpile`

The default `payload generate:types` uses tsx, which hits `ERR_REQUIRE_ASYNC_MODULE` on Node v22+
when plugins or dependencies contain top-level await. **Always use `--disable-transpile`** to bypass tsx:

```
npx payload generate:types --disable-transpile
```

This loads the config via Node's native ESM loader, which handles `.ts` extensions and top-level await correctly.

`"type": "module"` is set in `package.json` to suppress the `MODULE_TYPELESS_PACKAGE_JSON` warning.

## `next/cache` Imports — Must Be Dynamic

`payload generate:types --disable-transpile` loads `payload.config.ts` via raw Node ESM. The `next` package
has no `exports` map, so a static `import { revalidatePath } from "next/cache"` fails with `ERR_MODULE_NOT_FOUND`.

`lib/revalidate.ts` works around this with a try/catch dynamic import:

```ts
async function tryNextCache() {
  try {
    return await import("next/cache");
  } catch {
    return null;
  }
}
```

Don't refactor this back to a static import. It also lets CLI scripts (e.g. `npm run seed`) safely no-op
revalidation when no Next runtime is present.

## Build Needs a Seeded DB

`npm run build` prerenders `/` and that path queries Payload globals. SQLite tables are created lazily on
first DB use, so a fresh clone with no `payload.db` will fail the build.

Run `npm run seed` (or boot `npm run dev` once and let it create the schema) before building.

## `loadEnv.js` Node v24+ Patch Required

`node_modules/payload/dist/bin/loadEnv.js` uses a CJS default import from `@next/env` that returns `undefined` on Node v24+.
This file gets reset on `npm install`. After any install, apply this patch:

```diff
- import nextEnvImport from '@next/env';
- const { loadEnvConfig } = nextEnvImport;
+ import * as nextEnvImport from '@next/env';
+ const loadEnvConfig = nextEnvImport.loadEnvConfig ?? nextEnvImport.default?.loadEnvConfig;
```

## Layout Structure

Each route group owns its own `<html>` tag. The root `app/layout.tsx` must be a pass-through only:

```
app/
  layout.tsx              → pass-through: return <>{children}</>
  (payload)/              → Payload routes (admin, API)
    layout.tsx             → RootLayout from @payloadcms/next/layouts (has its own <html>)
    admin/
    api/
  (frontend)/             → Your frontend pages
    layout.tsx             → Your <html>, fonts, metadata
    page.tsx
    globals.css
```

Never render `<html>` or `<body>` in the root `app/layout.tsx` — it causes "mounting a new html component" errors.

<!-- END:payload-integration-rules -->
