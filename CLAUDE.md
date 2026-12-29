# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Hermès is a call-center console (French UI, Côte d'Ivoire telecom context, amounts in FCFA). Agents work through one flow: queue (`fil-attente`) → take a client → 360° client view (`vue-360/[id]`) → cases Kanban (`/cases`; the feature folder, API and Prisma model are still named `reclamations`). Stack: Next.js 16 App Router, React 19, Prisma 6 + MySQL 8.4, TanStack Query, Zustand, Zod 4, Tailwind v4.

Keep user-facing text and API error messages in French. Route segments are French too (`/fil-attente`, `/parametres`, `/tableau-de-bord`); `/cases` is the agreed exception, and `/reclamations` redirects to it (`next.config.ts`).

### Requirements (source of truth)
`docs/referentiel-exigences.md` consolidates every requirement from OCI's documents: the CDC, the security forms (E1–E15, SEC-API, containers), the Chantier 1 grid and the PAQ. It lists the requirements by category and in implementation order. It is a local file that git ignores, because its sources are confidential. Treat it as the target: cite requirement IDs (e.g. `C1-EF-14`, `E7.1`) when implementing. Check §13 before resolving any ambiguity, since it lists the contradictions between documents and the proposed decisions. The target stack is Next.js and NestJS (§14). The current code is a prototype, and §15 lists its gaps (for example, API routes have no auth and sessions last 8 h instead of 15 min).

## Commands

```bash
cp .env.example .env     # DATABASE_URL must live in .env: the Prisma CLI does not read .env.local
npm install              # postinstall runs `prisma generate`
npm run db:up            # MySQL only (docker compose service "db"), published on localhost:3308
npm run db:push          # sync schema.prisma to the DB (there is no prisma/migrations folder)
npm run db:seed          # DELETES all rows, then reseeds (prisma/seed.ts)
npm run db:demo-calls    # refills the queue with sample incoming calls; deletes nothing
npm run dev              # http://localhost:3000
npm run lint             # eslint (next core-web-vitals + typescript)
npx tsc --noEmit         # type check (no script for it)
npm run build
docker compose up -d --build   # full stack; app on http://localhost:3002
```

There is no test framework.

Seeded logins (password = role in lowercase + `123`): `dorine@hermes.ci` / `admin123` (ADMIN), `conseiller@hermes.ci`, `superviseur@hermes.ci`, `technicien@hermes.ci`.

The schema is managed with `db push`, not migrations, and the Docker container runs `prisma db push` on every start. Running `npm run db:migrate` would start a migration history, so ask before doing it. On start, the container runs `prisma/seed-if-empty.ts`, which seeds only when the `User` table is empty.

The Docker image builds with `npm ci` from `package-lock.json`. A `pnpm-lock.yaml` also exists, so keep `package-lock.json` up to date when you change dependencies.

## Architecture

### Auth and roles (custom, no auth library)
- Sessions are an HMAC-signed cookie, `hermes_session` (`src/lib/crypto.ts`: scrypt password hashes, `base64url(payload).signature` tokens signed with `SESSION_SECRET`). Login and logout are in `src/app/api/auth/*`.
- `src/proxy.ts` is the Next 16 replacement for `middleware.ts`. It only checks that the cookie exists and redirects to `/login`, and it does not run on `/api/*`.
- The real checks are done on the server: `src/app/(app)/layout.tsx` calls `getSession()`, and every page calls `await requireAccess("/<first-segment>")` (`src/lib/auth.ts`).
- Access rules come from `PAGE_ROLES` in `src/lib/roles.ts`; ADMIN can reach every page. The shell (dark left sidebar) uses the same `canAccess`. When you add a page, add its `PAGE_ROLES` entry, a navigation item in `MAIN_NAV` or `FOOTER_NAV` (`src/components/layout/navigation.ts`) and the `requireAccess` call.
- `roles.ts` must stay safe to import on the client, which is why it redefines `Role` instead of importing it from `@prisma/client`.
- API route handlers currently check neither the session nor the role.

### Data flow
- Pages in `src/app/(app)/` are thin server components. Interactive parts are `*-live.tsx` client components in `src/features/<feature>/components/`. They call `/api/*` through TanStack Query, using `getJSON`/`sendJSON` from `src/lib/api.ts`, which throw an `Error` carrying the API's `{ error }` message.
- Query keys are plain resource names (`["queue"]`, `["reclamations"]`, `["stats"]`, …). Mutations invalidate the keys they affect, usually including `["stats"]`. Report results with the `toast` helper (`src/stores/toast-store.ts`).
- Zustand stores (`src/stores/`) hold only UI state shared across components (selected case and cases view, Vue 360° view, call controls, toasts). Server data stays in React Query.
- A few pages (for example `vue-360/[id]/page.tsx`) query Prisma directly and map the rows to the types in `src/features/<feature>/types.ts`.
- Static mockup leftovers: a component without the `-live` suffix that has a `-live` sibling (`case-board`, `notes-card`, …) is the original static mockup and nothing imports it, so edit the `-live` file. Each feature's `data.ts` holds mock data, but the live components still import its icon and action definitions.

### API conventions (`src/app/api/**/route.ts`)
- Validate the body with Zod `safeParse`. On failure, return `NextResponse.json({ error: "<French message>" }, { status: 400 })`.
- Never return Prisma rows directly. Map them to the DTOs in `src/types/api.ts`, with dates as ISO strings plus preformatted French labels from `src/lib/format.ts`. Reclamations go through `serializeReclamation` (`src/lib/reclamations.ts`).
- GET handlers declare `export const dynamic = "force-dynamic"`. Dynamic `params` is a `Promise` and must be awaited (Next 16).

### Domain workflows
- **Reclamations:** `NOUVEAU → EN_ANALYSE → INTERVENTION → RESOLUTION → CLOTURE`. A status change goes through `PATCH /api/reclamations/[id]`, which sets `slaPercent` from `SLA_BY_STATUS` and appends a `ReclamationEvent`. The status list is written out in the Prisma enum, `src/types/api.ts`, the Zod enum in that route and `STATUS_ORDER`, so update all four together.
- **Queue:** each client has at most one `QueueEntry` (`clientId` is unique). `WAITING`: taking it (`PATCH /api/queue/[id]`) sets `IN_PROGRESS` and the UI goes to `/vue-360/[clientId]`. `DONE`: hanging up (`DELETE /api/queue/active`). Call state and actions (hang up, next client) go through `src/features/appel/hooks/use-call.ts`; do not reimplement them in a page.

### Styling
Tailwind v4 has no `tailwind.config`. All design tokens live in `src/styles/theme.css` (imported by `globals.css`): a raw `--palette-*` layer in `:root`, then semantic tokens in `@theme` (`brand`, `ink`, `muted`, `surface`, `night`, `line`, `success`, `info`, `warning`, `danger`, …, plus `rounded-panel/field/chip`, `shadow-card/tile/field`, `text-micro/mini/title/metric`, and the `bg-gradient-brand/soft/night/ember` utilities). Use them instead of raw hex values; add a token there if one is missing. Spacing uses v4's dynamic scale (`h-8.75` = 35 px) to match Figma measurements.

The design system follows the Hermès screens of Figma file `gXTW8jdczkEi4ll9MQawy8` (implemented without the watermark; screen-to-route mapping in `docs/inventaire-pages.md`). Reusable components are in `src/components/ui/`, the shell (`Sidebar`, `Header`, `PageActions`) in `src/components/layout/`. Reference pages: `/`, `/vue-360/[id]`, `/cases`, `/fil-attente`. Build new pages from these. Tailwind only emits the theme variables it sees used as classes, so use classes such as `stroke-serie-1` rather than building `var(--color-…)` names at runtime. The `2xl` breakpoint is set to 1440 px because the mockups are 1500 px wide.

**Responsive:** phones (< `md`) get `MobileNav` (drawer) and a compact two-row header; the sidebar starts at `md`. Lists and tables switch between card rows and columns with container queries (`@container` + `@[…]:`), because their width depends on the page layout, not only on the screen. Use `pointer-coarse:` for larger touch targets, and put `relative` on any `overflow-x-auto` wrapper that contains `sr-only` text (otherwise the page overflows). Content is capped at `max-w-app`. Check new pages at 320, 768, 1024, 1366 and 1920 px.

**Charts and tables:** build charts from `src/components/ui/chart.tsx` (Recharts wrappers: `StackedColumns`, `LineTrend`, `RankedBars`, `ChartCard`, `Sparkline`) and data tables from `src/components/ui/data-table.tsx` (TanStack Table **v9**, whose API differs from v8: read `node_modules/@tanstack/react-table/skills/`). Chart colours are the `--color-chart-*` tokens, declared in `@theme static` so `var()` works; their order was checked for colour blindness, and a colour always follows the same data (channels: `src/lib/channels.ts`). CSV export goes through `src/lib/csv.ts`. The analytics block of `/tableau-de-bord` uses deterministic test data (`src/features/dashboard/data.ts`) and is labelled as such on screen.

`cn()` from `src/lib/utils.ts` only concatenates: it does not merge Tailwind classes, so never override a component's colour or text size through `className`; add a variant or prop instead (e.g. `Button variant="cancel"`, `buttonClasses({ textSize })`, `TextInput surface="card"`). Icons are SVG components in `src/components/icons.tsx` (no icon library); the "Design system" section holds the Figma paths with `currentColor`, sized with `size-*`. The `@/*` path alias points to `src/*`.
