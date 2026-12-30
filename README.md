# Trading Journal

> 🚧 **Dieses Projekt befindet sich noch in aktiver Entwicklung.** Es ist ein laufendes Portfolio-Projekt und wird kontinuierlich weiter ausgebaut — einzelne Funktionen sind noch nicht fertig oder können sich noch ändern.

Eine Web-App für Trader, um Trades zu protokollieren, die eigene Performance mit aussagekräftigen Charts zu analysieren, Chart-Screenshots anzuhängen und die psychologische Seite des Tradings zu reflektieren. Als Full-Stack-SaaS gebaut, mit klarem Fokus auf ein hochwertiges, dunkles UI (Dark-Mode-first).

## ✨ Funktionen

- **Trade-Protokollierung** — vollständiges CRUD für Trades mit Ein-/Ausstieg, P&L, Setups, Emotionen und Notizen (Validierung mit `react-hook-form` + `zod`)
- **Dashboard-Analyse** — Equity-Kurve, P&L-Aufschlüsselung nach Emotion und zentrale Kennzahlen-Karten (`recharts`)
- **Screenshot-Upload** — Chart-Screenshots zu jedem Trade hinzufügen (Supabase Storage)
- **Filterung** — Trades-Tabelle nach Setup, Ergebnis u. v. m. filtern und sortieren
- **Authentifizierung** — E-Mail-Login über Supabase, mit Row Level Security, sodass jede:r Nutzer:in nur die eigenen Daten sieht
- **Review-Workflow** — eigene Review-Seite, um vergangene Trades zu reflektieren
- **KI-gestützte Insights** *(geplant)* — manuelle, freiwillige KI-Analyse von Trading-Mustern (kostenkontrolliert, niemals automatisch)
- **Light-/Dark-Theme** — `next-themes`, Dark-Mode-first-Design

## 🛠 Tech-Stack

| Ebene        | Technologie                                                         |
| ------------ | ------------------------------------------------------------------ |
| Framework    | [Next.js 16](https://nextjs.org) (App Router) · React 19           |
| Sprache      | TypeScript                                                         |
| Styling      | Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com) · Base UI     |
| Backend      | [Supabase](https://supabase.com) — Postgres, Auth, Storage, RLS    |
| Formulare    | react-hook-form · Zod                                              |
| Charts       | Recharts                                                           |
| Tooling      | ESLint · Prettier · pnpm                                           |

## 🏗 Architektur-Highlights

- **Repository-Pattern** für den Datenzugriff (`src/lib/trades/repo.ts`) mit austauschbaren Backends — ein `local-storage-repo` für Offline/Entwicklung und ein `supabase-repo` für die Produktion.
- **Typisierte Domain-Modelle** in `src/types/` (Trades, Accounts, Setups, KI).
- **Server-/Client-Trennung für Supabase** (`src/lib/supabase/`) nach dem SSR-Muster des App Routers.
- **Wiederverwendbare UI-Schicht** in `src/components/ui/` (auf shadcn-Basis), bewusst getrennt von den Feature-Komponenten.

## 🚀 Erste Schritte

```bash
# 1. Abhängigkeiten installieren
pnpm install

# 2. Umgebungsvariablen einrichten
cp .env.local.example .env.local
# anschließend Supabase-URL + Anon-Key eintragen

# 3. Entwicklungsserver starten
pnpm dev
```

Öffne [http://localhost:3000](http://localhost:3000).

### Umgebungsvariablen

Siehe [`.env.local.example`](.env.local.example). Du brauchst ein kostenloses [Supabase](https://supabase.com)-Projekt:

| Variable                         | Beschreibung                            |
| -------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase-Projekt-URL                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supabase Anon-/Public-Key (RLS-gesichert) |
| `ANTHROPIC_API_KEY`              | Optional: Anthropic-Key für KI-Auswertungen (nur serverseitig) |

## 🗺 Roadmap

- [x] Dashboard-Kennzahlen (Trefferquote, Erwartungswert, R-Multiples)
- [x] Futures-Workflow mit direkter P&L-Eingabe
- [x] Unterstützung mehrerer Accounts & Setup-Bibliothek
- [x] Kalenderansicht mit P&L pro Tag
- [x] KI-gestützte Muster- & Fehlererkennung (manuell, kostenkontrolliert)

## 📄 Lizenz

Privates Portfolio-Projekt. Alle Rechte vorbehalten.
