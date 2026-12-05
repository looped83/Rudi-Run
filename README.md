# Rudi-Run

Ein Pixel-Endless-Runner durch Berlin: Rudi springt durch zehn Zonen: von Kreuzberg über Spreeufer, Tempelhofer Feld, Alex, Brandenburger Tor, Museumsinsel, East Side Gallery, Mauerpark und Potsdamer Platz bis zum Ku'damm – danach geht's wieder von vorn los. Mit gemeinsamer Top-10-Bestenliste, Missionen, Outfits und Power-ups.

**Spielen:** https://looped83.github.io/Rudi-Run/ – auf dem Handy über „Zum Home-Bildschirm“ auch als Vollbild-App.

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `index.html` | Markup, lädt CSS und Scripts |
| `css/style.css` | Gesamtes Styling (Mobile-first, Desktop ab `hover:hover` + `pointer:fine`) |
| `js/core.js` | DOM-Referenzen, gemeinsamer Zustand, `store` (localStorage), Zeichen-Grundfunktionen |
| `js/zones-more.js` | Zonen 5–10 (Brandenburger Tor bis Ku'damm) und ihre Animationen; wird vor `scenery.js` geladen |
| `js/scenery.js` | Die ersten vier Zonen, die Zonenliste `ZN`, Parallax-Ebenen, Himmel und Effekte |
| `js/view.js` | WebGL-Nachbearbeitung mit 2D-Fallback, `layout()` |
| `js/sprites.js` | Rudi (Vektor-Rig → Pixel-Art), Outfits, Hindernisse, Passanten |
| `js/audio.js` | Soundeffekte und Chiptune-Sequencer (Web Audio) |
| `js/game.js` | Missionen, Outfits, Spielzustand, Update-Schleife, Zeichnen, Rundenablauf |
| `js/leaderboard.js` | Supabase-Bestenliste, Offline-Warteschlange, Namensabfrage |
| `js/ui.js` | Eingaben, HUD-Icons, Mobile-Menü, Resize, Start |
| `fonts/` | Selbst gehostete Schriften (DM Sans, Press Start 2P, SIL OFL) |
| `supabase/schema.sql` | Tabelle, Rechte und Funktionen der Bestenliste |
| `tests/smoke.js` | End-to-End-Smoke-Test (Desktop + iPhone, Supabase gemockt) |
| `AUDIT.md` | Performance-, Clean-Code-, Green-Code- und Bug-Audit |

Die Scripts sind klassische Scripts ohne Build-Schritt. Sie werden mit `defer` in fester Reihenfolge geladen und teilen sich einen globalen Scope. Neue Top-Level-Namen müssen daher eindeutig sein, und die Reihenfolge in `index.html` muss erhalten bleiben. Kurznamen der Engine (`x`, `t`, `W`, `H`, `G` …) sind oben in `js/core.js` erklärt.

## Lokal starten

Die Seite braucht einen einfachen Webserver, weil `file://` die Bestenliste blockiert:

```bash
python3 -m http.server 8000   # oder: npx serve .
# → http://localhost:8000
```

## Prüfen

```bash
npm install --no-save playwright prettier@3
npx playwright install chromium
npx prettier --check "js/*.js" "css/*.css" index.html   # Formatierung
node tests/smoke.js                                       # Spiel durchspielen, Desktop + iPhone
```

Beide Prüfungen laufen automatisch als GitHub-Action (`.github/workflows/checks.yml`) bei jedem Pull Request und Push auf `main`.

## Deployment

GitHub Pages veröffentlicht den Branch `main` (Root-Verzeichnis). Änderungen laufen über Pull Requests, nach dem Merge ist die neue Version nach ca. 1 Minute live. Browser cachen die Dateien bis zu 10 Minuten.

## Bestenliste (Supabase)

- **Schema:** `supabase/schema.sql` einmal im SQL-Editor eines Supabase-Projekts ausführen.
- **Verbindung:** URL und Publishable Key stehen in `js/leaderboard.js`. Der Key ist öffentlich gedacht, die Datenbank erlaubt nur Lesen und die beiden RPCs.
- **Einträge entfernen:** im Supabase-SQL-Editor, z. B. `delete from rudi_scores where nick = '…';`

## Datenschutz

Keine Cookies, kein Tracking, keine Drittanbieter-Requests außer Supabase. Spielstände bleiben im Browser. Für die Bestenliste gehen Spielername, Punkte, Zone und eine zufällige, nicht öffentliche Spieler-ID an Supabase (EU). Den Hinweis für Spieler findest du im Spiel unter „Datenschutz“.

## Lizenz

Code: MIT (siehe `LICENSE`). Schriften: SIL Open Font License 1.1 (siehe `fonts/OFL.txt`).
