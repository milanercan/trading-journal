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

## Mit Docker starten

Docker packt die fertige App mit allem, was sie zum Laufen braucht, in ein Image. Node.js und pnpm müssen dafür nicht auf dem eigenen Rechner installiert sein.

### Voraussetzungen

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ist installiert und gestartet (Docker Compose 2.20 oder neuer ist enthalten)
- Port 3000 ist frei
- ein Supabase-Projekt, eingerichtet wie unter [Lokal starten](#-lokal-starten) beschrieben

### Umgebungsvariablen einrichten

Die Vorlage kopieren und die eigenen Werte eintragen. Wer die App schon mit `pnpm dev` nutzt, hat diese Datei bereits und muss nichts ändern.

```powershell
Copy-Item .env.local.example .env.local
```

| Variable                        | Wann gebraucht | Geheim? | Wofür                                                  |
| ------------------------------- | -------------- | ------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | beim Build     | nein    | Adresse des Supabase-Projekts                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | beim Build     | nein    | öffentlicher Schlüssel, geschützt durch die RLS-Regeln |
| `ANTHROPIC_API_KEY`             | zur Laufzeit   | **ja**  | KI-Auswertung (optional, der Rest läuft auch ohne)     |

Next.js schreibt alle Werte mit `NEXT_PUBLIC_` beim Build fest in den JavaScript-Code. Deshalb gilt nach einer Änderung:

- `NEXT_PUBLIC_…` geändert: Image neu bauen mit `docker compose up --build`
- `ANTHROPIC_API_KEY` geändert: `docker compose up -d` genügt, der Container wird neu erstellt

### Starten

```powershell
docker compose up --build
```

Die App läuft danach unter [http://localhost:3000](http://localhost:3000). Der erste Build dauert etwa ein bis zwei Minuten, spätere sind durch den Cache deutlich schneller.

### Aufbau

```mermaid
flowchart LR
  subgraph Build["docker compose build"]
    deps["deps<br/>Pakete installieren"] --> builder["builder<br/>next build"] --> runner["runner<br/>fertiges Image"]
  end
  runner --> web["Container web<br/>Port 3000"]
  Browser -->|localhost:3000| web
  Browser --> Supabase
  web --> Supabase
  web -->|nur nach Klick| Claude["Claude API"]
```

| Datei                                  | Aufgabe                                                          |
| -------------------------------------- | ---------------------------------------------------------------- |
| [`Dockerfile`](Dockerfile)             | baut das Image in drei Stufen, nur die letzte wird ausgeliefert  |
| [`compose.yaml`](compose.yaml)         | Einstiegspunkt, lädt die Werte aus `.env.local`                  |
| [`compose.app.yaml`](compose.app.yaml) | beschreibt den Container: Port, Variablen, Healthcheck, Neustart |
| [`.dockerignore`](.dockerignore)       | Positivliste: Nur was dort steht, gelangt überhaupt in den Build |

- **Klein:** Das Image enthält nur den Server und die Pakete, die er wirklich nutzt (rund 72 MB komprimiert).
- **Ohne Root-Rechte:** Die App läuft als Nutzer `node` und kann ihren eigenen Code nicht verändern.
- **Keine Geheimnisse im Image:** Der Anthropic-Key wird erst dem laufenden Container übergeben.
- **Nur lokal erreichbar:** Der Port ist an `127.0.0.1` gebunden, andere Geräte im Netzwerk kommen nicht heran.
- **Supabase bleibt extern:** Datenbank, Login und Dateien liegen weiter dort. Beim Löschen des Containers gehen keine Trades verloren.

### Lokale Entwicklung oder Docker?

|                    | `pnpm dev`                   | Docker                                    |
| ------------------ | ---------------------------- | ----------------------------------------- |
| Gedacht für        | Programmieren                | Testen und Ausliefern der fertigen App    |
| Änderungen am Code | sofort sichtbar              | erst nach einem neuen Build               |
| Modus              | Entwicklung                  | Produktion, optimiert                     |
| Umgebung           | Node.js des eigenen Rechners | überall gleich (Node.js 24, Alpine Linux) |

### Befehle

| Befehl                            | Was passiert                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| `docker compose up --build`       | baut das Image und startet die App, Logs erscheinen im Terminal (`Strg` + `C` beendet) |
| `docker compose up -d`            | startet im Hintergrund mit dem vorhandenen Image                                       |
| `docker compose down`             | stoppt und entfernt Container und Netzwerk, das Image bleibt                           |
| `docker compose ps`               | zeigt den Status, `healthy` heißt: Die App antwortet                                   |
| `docker compose logs -f`          | zeigt die Logs fortlaufend (`Strg` + `C` beendet nur die Anzeige)                      |
| `docker compose build --no-cache` | baut alles ohne Cache neu, falls ein Build sich seltsam verhält                        |
| `docker images`                   | listet die Images mit ihrer Größe auf                                                  |

Den laufenden Container untersuchen:

```powershell
# Shell im Container öffnen (mit "exit" wieder verlassen)
docker compose exec web sh

# Unter welchem Nutzer läuft die App?
docker compose exec web id

# Letzte Ergebnisse des Healthchecks
docker inspect trading-journal-web-1 --format '{{json .State.Health}}'
```

> `docker compose config` und `docker inspect` können den Anthropic-Key im Klartext anzeigen. Diese Ausgaben nicht öffentlich teilen.

### Häufige Fehler

| Meldung oder Problem                                       | Ursache und Lösung                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `error during connect … dockerDesktopLinuxEngine`          | Docker Desktop läuft nicht. Starten und warten, bis „Engine running“ angezeigt wird.                                                       |
| `.env.local: The system cannot find the file specified`    | Die Datei fehlt, siehe [Umgebungsvariablen einrichten](#umgebungsvariablen-einrichten).                                                    |
| `required variable NEXT_PUBLIC_… is missing a value`       | In `.env.local` ist der Wert leer.                                                                                                         |
| `port is already allocated` oder `Ports are not available` | Port 3000 ist belegt, oft durch ein laufendes `pnpm dev`. Dieses beenden oder in `compose.app.yaml` z. B. `127.0.0.1:3001:3000` eintragen. |
| Änderung am Code ist nicht sichtbar                        | Es läuft noch das alte Image. Mit `docker compose up --build` neu bauen.                                                                   |
| `ERR_PNPM_OUTDATED_LOCKFILE`                               | `package.json` und `pnpm-lock.yaml` passen nicht zusammen. Lokal `pnpm install` ausführen.                                                 |
| Build bricht beim Laden von Google Fonts ab                | Der Build braucht Internet, weil Next.js die Schriftart dabei herunterlädt.                                                                |
| Anmeldung meldet „Can't reach the server“                  | Supabase ist nicht erreichbar. Kostenlose Projekte pausieren nach längerer Inaktivität und lassen sich im Dashboard reaktivieren.          |
| KI-Auswertung meldet einen fehlenden API-Key               | `ANTHROPIC_API_KEY` in `.env.local` eintragen und `docker compose up -d` ausführen.                                                        |

## 📄 Lizenz

Privates Portfolio-Projekt. Alle Rechte vorbehalten.
