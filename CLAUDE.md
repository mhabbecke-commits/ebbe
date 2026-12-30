# CLAUDE.md

Guidance for AI assistants working in this repository.

## What this is

**Ebbe** — a German-language budget tracker for private households ("Am Monatsende weißt du, warum."). A fully client-side, statically exported Next.js app: no backend, no API routes, no database, no login, no environment variables. All data lives in the browser's `localStorage`. Deployed to Vercel via static export on every push to `main`.

`REQUIREMENTS.md` is the product spec (in German) and the source of truth for scope, brand, tone, and the Definition of Done. Read it before making product-level decisions. Features listed under "Nicht im Umfang" (bank sync, accounts, recurring transactions, multi-currency, …) are deliberately out of scope — do not add them.

## Commands

```bash
npm run dev     # dev server
npm run build   # production build (static export to out/)
npm run lint    # eslint
npm start       # serve production build
```

There is no test suite. Verification = `npm run build` (must succeed with no errors) plus checking the affected route in the browser. The quality bar includes Lighthouse Performance and Accessibility ≥ 90 and zero console errors in the production build.

## Stack

- Next.js 16 (App Router) with `output: "export"` in `next.config.ts` — static export only. Never add API routes, server actions, or anything requiring a server.
- TypeScript strict mode, path alias `@/*` → repo root.
- Tailwind CSS 4 — design tokens are defined in `@theme` in `app/globals.css` (there is no `tailwind.config`). Colors: `petrol`, `amber`, `offwhite`, `card`, `slate`, `green` (income), `rust` (expenses/overspend). Fonts: `font-display` (Bricolage Grotesque, headings only), `font-body` (Inter), `font-mono` (IBM Plex Mono — always with `tabular-nums` for amounts).
- Recharts for charts, lucide-react for icons.
- State: React Context + reducer (`context/EbbeContext.tsx`). No Redux, no external state manager.

## Layout

```
app/                    One page.tsx per route; all pages are "use client"
  page.tsx              /               Übersicht (dashboard)
  transaktionen/        /transaktionen  transaction list, filters, create/edit dialog
  budgets/              /budgets        budget cards with Tidenband
  auswertung/           /auswertung     charts (Recharts) + month comparison table
  einstellungen/        /einstellungen  categories, export/import, demo data, danger zone
  layout.tsx            fonts, <EbbeProvider>, <HauptNavigation>
components/             Grouped by feature (transaktionen/, budgets/, auswertung/,
                        einstellungen/, nav/, monat/, tidenband/) plus shared ui/
                        (Button, Dialog, BestaetigungsDialog, Betragsfeld)
context/EbbeContext.tsx Provider, reducer, all action types, useEbbe() hook
lib/                    Pure logic and helpers (see below)
```

Key `lib/` modules:

- `types.ts` — domain model: `Transaktion`, `Kategorie`, `Budget`, `Einstellungen`, `EbbeState`
- `storage.ts` — `localStorage` key `ebbe.v1`, `ERSTZUSTAND`, schema-version migration scaffold, `validiereZustand`
- `geld.ts` — cent math and de-DE amount formatting/parsing
- `monat.ts` / `useAktiverMonat.ts` — month math and month navigation via URL param
- `tidenband.ts` — pure calculation behind the Tidenband component
- `export.ts` — JSON export/import, CSV export (semicolons, decimal comma, BOM for Excel de-DE)
- `standardKategorien.ts`, `farben.ts`, `demoDaten.ts`, `id.ts`, `letzteKategorie.ts`

## Conventions

### German naming, everywhere

The entire codebase is German: identifiers (`zustand`, `betrag`, `hydriert`, `formatiereCents`), component names (`TransaktionsDialog`, `MonatsSwitcher`), reducer actions (`TRANSAKTION_HINZUFUEGEN`), comments, commit messages, and all UI copy. Keep it that way — new code follows the same convention. Umlauts are transliterated in identifiers (`LOESCHEN`, `waehrung`) but written out in UI text.

### Money is integer cents

Amounts are stored and computed exclusively as positive integer cents (`betrag: number`); the sign comes from `typ: "einnahme" | "ausgabe"`. Never compute in float euros. Formatting happens only at display time via `formatiereCents()` (`Intl.NumberFormat("de-DE")`), and user input is parsed with `parseEingabeZuCents()` (accepts de-DE formats like `1.234,56`). `lib/geld.ts` is the only place that touches floating-point euros.

### State and persistence

- All mutations go through the reducer in `context/EbbeContext.tsx` via typed actions; components use `useEbbe()` to get `{ zustand, dispatch, hydriert }`.
- The whole `EbbeState` is persisted as one JSON blob under `localStorage` key `ebbe.v1`. If you change the data model, bump `AKTUELLE_SCHEMA_VERSION` in `lib/storage.ts` and add a migration to `MIGRATIONEN` (keyed by the version being migrated *from*).
- UI-only convenience state (e.g. last-used category) gets its own storage key, not a slot in `ebbe.v1`.
- Deleting a category cascades: its transactions and budget are removed too.

### Hydration discipline (critical for static export)

The server-rendered HTML is built without `localStorage`, so:

- `localStorage` is read only in a mount `useEffect`, never during render.
- Every page checks `hydriert` from `useEbbe()` and renders a `LadeSkeleton` until it's true.
- The initial state must be deterministic — standard categories have fixed IDs (`kat-wohnen`, …), never random ones.
- `useAktiverMonat()` uses `useSearchParams()`, so every page using it (directly or via `MonatsSwitcher`) must wrap its content in a `<Suspense>` boundary — see the `Seite`/`Inhalt` split pattern in `app/page.tsx`.

### Month navigation

The active month lives in the URL as `?monat=YYYY-MM` (not in context), so it survives reloads and stays consistent when navigating between Übersicht, Budgets, and Auswertung. Use `useAktiverMonat()` — it provides `jahr`, `monat`, prev/next handlers, and an `href(pfad)` helper that preserves the month across links.

### Performance

Recharts is heavy and only used on `/auswertung`; each chart component is imported there via `next/dynamic` with `ssr: false` — individually, not bundled together (deliberate Lighthouse-tested choice, see the comment in `app/auswertung/page.tsx`). Keep it that way and don't import Recharts statically anywhere. Fonts load only the weights actually used (see `app/layout.tsx`).

### Accessibility and tone

- Keyboard: visible focus ring on everything interactive (global `:focus-visible` in `globals.css`), dialogs close on `Esc` with a focus trap (`components/ui/Dialog.tsx`), destructive actions go through `BestaetigungsDialog`.
- Color is never the only signal: amounts carry a `+`/`−` sign in addition to green/rust. Amber backgrounds only get dark text (contrast ≥ 4.5:1). `prefers-reduced-motion` is respected globally.
- UI copy is sober and non-judgmental: no exclamation marks, no emojis, no gamification. Empty states phrase an action, not an apology („Noch keine Ausgaben in diesem Monat. Erste Buchung anlegen.").

### The Tidenband

The signature component (`components/tidenband/Tidenband.tsx`): a horizontal bar showing remaining budget as a receding water level, with a thin vertical marker at the elapsed-month position. On overspend it turns rust and overflows the edge. All math is in `lib/tidenband.ts` as a pure function (`berechneTidenband`) — extend it there, not in the component.

### Git

- One focused commit per step, German commit messages describing what changed (see `git log` for the style, e.g. „Schritt 6: Auswertung mit Recharts").
- Run `npm run build` before committing; check the affected route in the browser when behavior changed.
