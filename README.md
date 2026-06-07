# Trading Journal

> 🚧 **In active development.** A premium, AI-assisted trading journal built as a full-stack SaaS — track trades, review performance, and learn from your own data.

A web app for traders to log their trades, analyze performance with rich charts, attach chart screenshots, and reflect on the emotional/psychological side of trading. Built dark-mode-first with a focus on a clean, premium UI.

## ✨ Features

- **Trade logging** — full CRUD for trades with entry/exit, P&L, setups, emotions and notes (`react-hook-form` + `zod` validation)
- **Dashboard analytics** — equity curve, P&L breakdown by emotion, and key stat cards (`recharts`)
- **Screenshot uploads** — attach chart screenshots to each trade (Supabase Storage)
- **Filtering** — filter and sort the trades table by setup, outcome and more
- **Authentication** — email auth via Supabase, with Row Level Security so each user only sees their own data
- **Review workflow** — dedicated review page to reflect on past trades
- **AI-assisted insights** *(planned)* — manual, opt-in AI analysis of trading patterns (cost-controlled, never automatic)
- **Light / dark theme** — `next-themes`, dark-mode-first design

## 🛠 Tech Stack

| Layer        | Tech                                                                 |
| ------------ | ------------------------------------------------------------------- |
| Framework    | [Next.js 16](https://nextjs.org) (App Router) · React 19            |
| Language     | TypeScript                                                          |
| Styling      | Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com) · Base UI      |
| Backend      | [Supabase](https://supabase.com) — Postgres, Auth, Storage, RLS     |
| Forms        | react-hook-form · Zod                                               |
| Charts       | Recharts                                                            |
| Tooling      | ESLint · Prettier · pnpm                                            |

## 🏗 Architecture Highlights

- **Repository pattern** for data access (`src/lib/trades/repo.ts`) with swappable backends — a `local-storage-repo` for offline/dev and a `supabase-repo` for production.
- **Typed domain models** in `src/types/` (trades, accounts, setups, AI).
- **Server/Client Supabase split** (`src/lib/supabase/`) following the App Router SSR pattern.
- **Reusable UI layer** in `src/components/ui/` (shadcn-based) kept separate from feature components.

## 🚀 Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.local.example .env.local
# then fill in your Supabase URL + anon key

# 3. Run the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

See [`.env.local.example`](.env.local.example). You'll need a free [Supabase](https://supabase.com) project:

| Variable                         | Description                          |
| -------------------------------- | ------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase project URL                 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supabase anon/public key (RLS-gated) |

## 🗺 Roadmap

- [ ] Import trades from broker/CSV
- [ ] AI-powered pattern & mistake detection (manual, cost-controlled)
- [ ] More dashboard metrics (win rate, expectancy, R-multiples)
- [ ] Multi-account support

## 📄 License

Personal portfolio project. All rights reserved.
