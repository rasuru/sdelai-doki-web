# Сделай Доки Web

Run `pnpm install` and `pnpm dev` from this directory. Vite proxies `/api` to
the Kotlin server at `http://localhost:8080`. Copy `.env.example` to `.env` to
override the development target. For production, serve `/api` on the same
origin or set `VITE_API_BASE_URL` before building.

- `src/App.tsx` defines Wouter routes and `src/main.tsx` wires up TanStack Query
  and the theme provider.
- `src/pages` contains route-level views. Keep feature-specific hooks, view
  models, and state in feature folders as those features are added.
- `src/api` contains request helpers and feature API modules.
- `src/components/site` holds shared page layouts, and `src/components/ui` is
  the shadcn component directory. `src/lib` holds shared utilities.
- `components.json` configures shadcn with Base UI, and `src/index.css` defines
  this app’s Tailwind tokens.

Use `pnpm build` for a type-checked production build, `pnpm lint` for ESLint,
and `pnpm format` for Prettier.
