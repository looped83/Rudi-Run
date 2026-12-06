# Rudi Runs

Ein Pixel-Endless-Runner durch Berlin: Rudi springt durch zehn Zonen: von Kreuzberg über Spreeufer, Tempelhofer Feld, Alex, Brandenburger Tor, Museumsinsel, East Side Gallery, Mauerpark und Potsdamer Platz bis zum Ku'damm – danach geht's wieder von vorn los. Mit gemeinsamer Top-10-Bestenliste, Missionen, Outfits und Power-ups.

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `index.html` | Markup, Meta-/Open-Graph-Tags, lädt CSS und Scripts |
| `css/style.css` | Gesamtes Styling (Mobile-first, Desktop ab `hover:hover` + `pointer:fine`; Touch-Geräte immer randlos im Vollbild) |
| `js/core.js` | DOM-Referenzen, gemeinsamer Zustand, `store` (localStorage), Zeichen-Grundfunktionen |
| `js/zones/helpers.js` | Gemeinsame Zeichenhelfer der Zonen (Skyline, Palais, Laternen, Bäume …) |
| `js/zones/*.js` | Eine Datei pro Zone (`kreuzberg.js` … `kudamm.js`), jeweils `zXxx(port)` mit Ebenen und Animationen |
| `js/scenery.js` | Zonenliste `ZN`, Ebenen-Aufbau und Cache, Parallax, Zonen-Dynamik, Himmel und Effekte |
| `js/view.js` | WebGL-Nachbearbeitung mit 2D-Fallback, `layout()` |
| `js/sprites/pixel.js` | Sprite-Pipeline (Vektor → Pixel-Art), Beleuchtung mit Normal-Maps |
| `js/sprites/rudi.js` | Rudis Rig, Animation und Outfits |
| `js/sprites/obstacles.js` | Hindernisse: Paletten, Sprites (`SPR`), Typen und Hitboxen (`OB`) |
| `js/sprites/creatures.js` | Lebendig animierte Tiere und Passanten (`LV`) |
| `js/audio.js` | Soundeffekte, Chiptune-Sequencer (Web Audio) und Haptik (`buzz`) |
| `js/game/hud.js` | Missionen, Outfits, HUD und Leben |
| `js/game/update.js` | Spielzustand, Kollisionen, Spawns, `update()` |
| `js/game/world.js` | Straßenleben: Passanten, Hunde, Deko, Sprechblasen |
| `js/game/draw.js` | Zeichnen: Hintergrund, Licht, Schatten, Items, `draw()` |
| `js/game/flow.js` | Spielschleife, Leerlauf-Rendering, Start, Game Over, Pause |
| `js/leaderboard.js` | Supabase-Bestenliste, Offline-Warteschlange, Namensabfrage |
| `js/save.js` | Spielstand-Sicherung in Supabase unter einem privaten Code, Wiederherstellen per Code |
| `js/ui.js` | Eingaben, Einstellungen, Mobile-Menü, Resize, Start, Service-Worker-Registrierung |
| `sw.js` | Service Worker: offline spielbar, schnelle Wiederholungsbesuche |
| `og-image.jpg`, `icon-*.png` | Vorschaubild für geteilte Links; App-Icons als Paar „Nacht“ (`icon-*.png`, Standard) und „Tag“ (`icon-light-*.png`), je mit Maskable-Variante für Android |
| `manifest*.webmanifest` | Web-App-Manifest, `manifest-light` mit den Tag-Icons |
| `fonts/` | Selbst gehostete Schriften (DM Sans, Press Start 2P, SIL OFL) |
| `supabase/schema.sql` | Tabelle, Rechte und Funktionen der Bestenliste |
| `tests/smoke.js` | End-to-End-Smoke-Test (Desktop, iPhone, offline; Supabase gemockt) |
| `AUDIT.md` | Aktueller technischer Stand und offene Punkte |

Die Scripts sind klassische Scripts ohne Build-Schritt. Sie werden mit `defer` in fester Reihenfolge geladen und teilen sich einen globalen Scope. Neue Top-Level-Namen müssen daher eindeutig sein, und die Reihenfolge in `index.html` muss erhalten bleiben: Top-Level-Code darf nur Namen aus früher geladenen Dateien verwenden (in Funktionen ist alles erlaubt). Eine neue Zone heißt: Datei in `js/zones/`, Script-Tag vor `scenery.js`, Eintrag in `ZN`. Kurznamen der Engine (`x`, `t`, `W`, `H`, `G` …) sind oben in `js/core.js` erklärt.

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
npx prettier --check "js/**/*.js" sw.js "css/*.css" index.html   # Formatierung
node tests/smoke.js        # Spiel durchspielen: Desktop, iPhone, offline
```

Beide Prüfungen laufen automatisch als GitHub-Action (`.github/workflows/checks.yml`) bei jedem Pull Request und Push auf `main`.

## Deployment

GitHub Pages veröffentlicht den Branch `main` (Root-Verzeichnis). Änderungen laufen über Pull Requests, nach dem Merge ist die neue Version nach ca. 1 Minute live. Browser cachen die Dateien bis zu 10 Minuten.

**App-Icons hell/dunkel:** Home-Bildschirme übernehmen das Icon einmalig beim Hinzufügen. `js/ui.js` setzt `apple-touch-icon` und Manifest passend zum aktuellen Hell-/Dunkelmodus, im Browser-Tab wechselt das Favicon automatisch mit.

**Service Worker:** Das Spiel kommt beim Wiederbesuch sofort aus dem Cache und wird im Hintergrund aktualisiert (stale-while-revalidate). Ein neues Release sehen wiederkehrende Spieler deshalb ab dem zweiten Aufruf nach dem Deployment. Es muss keine Version hochgezählt werden; neue Dateien aus `index.html` werden automatisch mitgecacht. Der SW ist nur unter `https` aktiv, nicht auf dem lokalen Dev-Server. `CACHE` in `sw.js` nur erhöhen, wenn man alles Gecachte verwerfen will.

## Versionierung

Rudi Runs folgt [Semantic Versioning](https://semver.org/lang/de/). Die Version steht in `js/core.js` (`VERSION`) und wird im Menü unter „Datenschutz“ angezeigt. So sieht man auch, ob ein Gerät noch eine ältere Version aus dem Cache zeigt.

Für ein Release:

1. `VERSION` in `js/core.js` erhöhen: Patch für Fehlerbehebungen, Minor für neue Inhalte und Features, Major für grundlegende Umbauten.
2. In `CHANGELOG.md` einen Abschnitt `## [x.y.z] – JJJJ-MM-TT` oben ergänzen.
3. Mergen. Der Workflow `release.yml` legt dann das GitHub-Release `vx.y.z` mit dem Changelog-Abschnitt als Text an.

Die automatischen Prüfungen schlagen fehl, wenn `VERSION` und der oberste Changelog-Eintrag nicht übereinstimmen.

## Bestenliste (Supabase)

- **Wettkampf:** Jeder Lauf, der beim Einsenden in die Top 10 kommt, wird ein eigener Eintrag und bleibt stehen. Ein Spieler kann mehrere Plätze belegen; ein Eintrag behält den Namen, unter dem er erzielt wurde.
- **Schema:** `supabase/schema.sql` einmal im SQL-Editor eines Supabase-Projekts ausführen.
- **Verbindung:** URL und Publishable Key stehen in `js/leaderboard.js`. Der Key ist öffentlich gedacht, die Datenbank erlaubt nur Lesen und die RPCs (`rudi_run`, dazu `rudi_submit` und `rudi_best` für ältere App-Versionen).
- **Spielstand-Code:** Leckerlis, Rekorde, Outfit, Missionen und Name werden nach jeder Runde unter einem zufälligen Code (`RUDI-XXXX-XXXX`) gesichert (`rudi_save`). Gespeichert wird nur ein SHA-256-Hash des Codes; `rudi_load` gibt den Stand samt Spieler-ID nur gegen den Code heraus.
- **Einträge entfernen:** im Supabase-SQL-Editor, z. B. `delete from rudi_runs where nick = '…';`

## Datenschutz

Keine Cookies, kein Tracking, keine Drittanbieter-Requests außer Supabase. Einstellungen bleiben im Browser. An Supabase (EU) gehen für die Bestenliste Spielername, Punkte, Zone und eine zufällige, nicht öffentliche Spieler-ID, dazu die Sicherung des Spielstands (Leckerlis, Rekorde, Outfit, Missionen, Name), abrufbar nur mit dem Spielstand-Code. Den Hinweis für Spieler findest du im Spiel unter „Datenschutz“.

## Lizenz

Code: MIT (siehe `LICENSE`). Schriften: SIL Open Font License 1.1 (siehe `fonts/OFL.txt`).
