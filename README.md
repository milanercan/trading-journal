# Trading Journal

Ein Tagebuch für Trader: Man hält fest, was man gehandelt hat, wie es ausgegangen ist und was man dabei gedacht und gefühlt hat. Die App wertet das aus und zeigt, was gut läuft und welche Fehler sich wiederholen.

## Warum ich das gebaut habe

Ich handle selbst Futures (Börsenkontrakte, zum Beispiel auf den Nasdaq oder auf Gold) und habe mein Journal früher in Notion geführt. Aufschreiben ging dort gut. Schwieriger war die Frage, was ich aus den ganzen Einträgen eigentlich lerne. Deshalb habe ich eine eigene App dafür gebaut.

Sie ist ein Portfolio-Projekt, an dem ich weiterarbeite. Alles, was hier beschrieben ist, funktioniert bereits.

## Was die App kann

**Trades eintragen.** Für den Alltag gibt es ein kurzes Formular mit dem Nötigsten. Wer mehr festhalten will, ergänzt Notizen, Emotionen und Screenshots vom Chart. Auch Tage, an denen man bewusst nicht gehandelt hat, lassen sich eintragen.

**Ergebnisse verstehen.** Das Dashboard zeigt Gewinn und Verlust, die Trefferquote und die Entwicklung über die Zeit. Man sieht auch, mit welcher Strategie, zu welcher Handelszeit und in welcher Stimmung man Geld verdient oder verliert. Ein Kalender zeigt das Ergebnis jedes einzelnen Tages.

**Muster erkennen mit KI.** Auf Knopfdruck liest Claude, das KI-Modell von Anthropic, die letzten Trades samt Notizen. Zurück kommen Stärken, wiederkehrende Fehler und konkrete Vorschläge für die nächsten Handelstage. Zu jedem Punkt sind die passenden Trades verlinkt, damit man ihn nachprüfen kann.

**Dinge wiederfinden.** Mit `Strg` + `K` durchsucht man Trades, Notizen und Seiten. Die Trade-Liste lässt sich unter anderem nach Strategie, Konto und Ergebnis filtern.

## Womit es gebaut ist

| Bereich              | Technologie                       |
| -------------------- | --------------------------------- |
| Oberfläche           | Next.js 16, React 19, TypeScript  |
| Gestaltung           | Tailwind CSS, shadcn/ui           |
| Datenbank und Login  | Supabase (PostgreSQL)             |
| KI-Auswertung        | Claude API von Anthropic          |
| Formulare, Diagramme | React Hook Form und Zod, Recharts |

## Entscheidungen, die mir wichtig waren

**Die KI soll keine überraschenden Kosten verursachen.** Jede Auswertung kostet Geld. Deshalb startet sie nie von selbst, sondern erst nach Klick und Bestätigung. Pro Auswertung geht genau eine Anfrage mit höchstens 100 Trades raus, und das Ergebnis wird gespeichert.

**Die KI soll nicht rechnen.** Sprachmodelle verrechnen sich leicht. Trefferquote, Gewinn und andere Kennzahlen berechnet darum mein eigener Code, und die KI bekommt die fertigen Zahlen. Ihre Antwort muss außerdem ein festes Format einhalten, sonst wird sie nicht angezeigt.

**Jeder sieht nur die eigenen Daten.** Diese Regel steckt direkt in der Datenbank (Row Level Security). Selbst bei einem Fehler in der Oberfläche gibt die Datenbank keine fremden Trades heraus.

**Eintragen muss schnell gehen.** Ein Journal hilft nur, wenn man es wirklich führt. Deshalb gibt man das Ergebnis direkt in Dollar ein, statt es aus Kursen und Stückzahlen berechnen zu lassen.

## Wo man im Code anfangen kann

- [`src/lib/ai/`](src/lib/ai): die KI-Auswertung, von der Auswahl der Trades bis zur geprüften Antwort
- [`src/lib/trades/`](src/lib/trades): Kennzahlen, Filter, Kalender und der Zugriff auf die Trades
- [`src/app/`](src/app): die einzelnen Seiten
- [`supabase/`](supabase): Aufbau der Datenbank und die Zugriffsregeln

## Lokal starten

Man braucht ein eigenes [Supabase](https://supabase.com)-Projekt. Dort führt man zuerst `schema.sql` aus dem Ordner `supabase/` aus, danach die Dateien `0002` bis `0006` der Reihe nach. Dann:

```bash
pnpm install
pnpm dev
```

Die App läuft anschließend unter [http://localhost:3000](http://localhost:3000).

## Mit Docker starten

Docker packt die fertige App mit allem, was sie zum Laufen braucht, in ein Image. Node.js und pnpm müssen dafür nicht auf dem eigenen Rechner installiert sein.

### Voraussetzungen

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ist installiert und gestartet (Docker Compose 2.20 oder neuer ist enthalten)
- Port 3000 ist frei
- ein Supabase-Projekt, eingerichtet wie unter [Lokal starten](#lokal-starten) beschrieben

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

## Lizenz

Privates Portfolio-Projekt. Alle Rechte vorbehalten.
