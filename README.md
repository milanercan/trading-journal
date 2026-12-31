# Trading Journal

> 🚧 **Laufendes Portfolio-Projekt.** Die unten beschriebenen Funktionen sind umgesetzt, die App wird weiterentwickelt.

Eine Web-App für Futures-Trader, um Trades zu protokollieren, die eigene Performance auszuwerten und die psychologische Seite des Tradings zu reflektieren. Als Full-Stack-App gebaut, mit Fokus auf ein ruhiges, dunkles UI und möglichst wenig Tipparbeit.

## ✨ Funktionen

- **Trades protokollieren** — P&L direkt in Dollar eingeben, dazu Setup, Account, Session, Emotion, Notizen und Lessons. Auch bewusst ausgelassene Trades („No Trade“) lassen sich festhalten.
- **Schnelleingabe** — kurzes Formular mit dem Nötigsten, das sich seitlich über der aktuellen Seite öffnet
- **Dashboard** — Gesamt-P&L, Trefferquote, durchschnittliches R, Erwartungswert und Equity-Kurve, dazu P&L nach Setup, Session oder Emotion. Nach Account filterbar.
- **KI-Review** — Claude sucht in mindestens 5 Trades nach Stärken, wiederkehrenden Fehlern und konkreten nächsten Schritten
- **Kalender** — Monatsansicht mit P&L pro Tag
- **Setups & Accounts** — eigene Setup-Bibliothek und mehrere Accounts (Eval, XFA, Live) mit Status
- **Suche** — mit `Strg`/`⌘` + `K` Trades, Notizen, Setups und Seiten finden
- **Filter in der URL** — gefilterte Trade-Listen lassen sich als Lesezeichen speichern
- **Screenshots** — Chart-Bilder zu jedem Trade hochladen
- **Login** — per E-Mail, alle Nutzer:innen sehen nur die eigenen Daten

## 🛠 Tech-Stack

| Ebene      | Technologie                                                     |
| ---------- | --------------------------------------------------------------- |
| Framework  | [Next.js 16](https://nextjs.org) (App Router) · React 19        |
| Sprache    | TypeScript                                                      |
| Styling    | Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com) · Base UI  |
| Backend    | [Supabase](https://supabase.com) — Postgres, Auth, Storage, RLS |
| KI         | Claude API (Anthropic SDK)                                      |
| Formulare  | react-hook-form · Zod                                           |
| Charts     | Recharts                                                        |
| Tooling    | ESLint · Prettier · pnpm                                        |

## 🏗 Architektur-Highlights

- **KI mit Kostenkontrolle** — ein Review startet nur per Klick und nach Bestätigung, umfasst höchstens 100 Trades und löst genau eine Anfrage aus. Ergebnisse werden gespeichert, der API-Key bleibt auf dem Server.
- **Strukturierte KI-Antworten** — Kennzahlen berechnet der eigene Code, nicht das Modell. Die Antwort wird per Zod-Schema geprüft und jede Erkenntnis mit den zugehörigen Trades verknüpft.
- **Row Level Security** — die Datenbank selbst trennt die Daten der Nutzer:innen, nicht nur der App-Code.
- **Repository-Pattern** — die UI greift über ein Interface auf Trades zu (`src/lib/trades/repo.ts`) und kennt Supabase nicht direkt.
- **Getrennte Supabase-Clients** für Server und Browser (`src/lib/supabase/`), passend zum App Router.

## 🚀 Lokal starten

Voraussetzung ist ein eigenes [Supabase](https://supabase.com)-Projekt. Die Datenbank wird mit den SQL-Dateien in [`supabase/`](supabase) eingerichtet: zuerst `schema.sql`, danach `0002` bis `0006` der Reihe nach.

```bash
pnpm install
pnpm dev
```

Danach läuft die App unter [http://localhost:3000](http://localhost:3000).

## 📄 Lizenz

Privates Portfolio-Projekt. Alle Rechte vorbehalten.
