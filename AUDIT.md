# Rudi-Run – Audit: Performance, Clean Code, Green Code, Bugs

Stand: 05.12.2026 · Basis: Branch `claude/peaceful-volta-nqzb3g` (Commit 7ec9b39) · Hosting: GitHub Pages (`main`) + Supabase (eu-west-1)

## Kurzfazit

Das Spiel ist technisch in gutem Zustand: keine Abhängigkeiten, 60 KB gzip, niedrige interne Auflösung (640×360), sauber abgesicherte Bestenliste. Die wichtigsten Baustellen kommen aus dem Wechsel vom Artefakt zu einer öffentlichen Website:

1. Der Live-Stand weicht vom Entwicklungsstand ab.
2. Google Fonts sind ein DSGVO-Risiko.
3. Das Spiel verbraucht im Leerlauf und bei stummgeschalteter Musik unnötig Energie.
4. Scores können bei Netzproblemen verloren gehen.

## Was bereits gut ist

- **Supabase-Sicherheit:** RLS aktiv, nur Lesen ist öffentlich. Schreiben geht nur über `rudi_submit` (`SECURITY DEFINER`, `search_path ''`, Eingaben werden geprüft und begrenzt). Die Spieler-ID (`player`) ist für anonyme Nutzer nicht lesbar, fremde Einträge lassen sich also nicht übernehmen.
- **XSS-sicher:** Namen werden per `textContent` gerendert, nie als HTML.
- **Schlank:** Keine Frameworks oder Libraries, eine HTML-Datei, App-Icons zusammen 29 KB.
- **Sparsam:** Das Spiel pausiert bei Tab-Wechsel, Fensterwechsel und Menü. Netzabrufe brechen nach 10 s ab (Timeout). Eine Datenbank-Bremse verhindert Spam-Aufrufe im Sekundentakt.
- **Rendering:** Fester interner Pixel-Canvas mit WebGL-Nachbearbeitung und Fallback auf 2D, wenn WebGL fehlt oder abstürzt.

## Befunde nach Priorität

### Hoch

| # | Bereich | Befund | Auswirkung | Fix |
|---|---|---|---|---|
| H1 | GitHub | `main` (live) enthält das Mobile-Layout ohne Burger-Menü. Burger-Menü und Top 10 liegen nur im Branch. | **Live kann man mobil nicht scrollen** und erreicht Bestenliste und Outfits nicht. | PR vom Branch nach `main` mergen. |
| H2 | Recht/Green | Google Fonts werden von Google-Servern geladen. | Die IP-Adresse geht ohne Einwilligung an Google (DSGVO, vgl. LG München I, 2022). Außerdem ein render-blockierender Fremd-Request. | Schriften als `woff2` selbst hosten (Latin-Subset, ca. 40 KB) und vorladen. |
| H3 | Green | Musik wird auch geplant, wenn Ton oder Musik aus sind: alle 40 ms neue Oszillatoren in einen stummen Kanal. | Unnötige CPU-Last und Akkuverbrauch während des ganzen Spiels. | Den Takt nur starten, wenn Ton und Musik an sind; beim Umschalten starten oder stoppen. |
| H4 | Green/Perf | Die Spielschleife läuft ungebremst mit der Bildwiederholrate (120 Hz auf iPhone Pro und Gaming-Monitoren). Pro Frame laufen 16 WebGL-Durchgänge. | Doppelte GPU-Last ohne sichtbaren Vorteil, mehr Hitze und Akkuverbrauch. | Auf 60 fps begrenzen. Die Spiellogik bleibt zeitbasiert. |
| H5 | Bug | Schlägt das Speichern eines Rekords fehl (Netz weg) oder läuft gerade ein anderer Aufruf, ist der Score **verloren**. | Spieler sehen ihren Rekord nie in der Bestenliste. | Unversendeten Score lokal merken und beim nächsten Laden oder bei `online` erneut senden. |

### Mittel

| # | Bereich | Befund | Fix |
|---|---|---|---|
| M1 | Green | Start- und Game-Over-Bildschirm rendern die komplette Szene inklusive WebGL 10× pro Sekunde. Das passiert auch, wenn das Menü sie verdeckt oder das Spiel aus dem Bild gescrollt ist. | Nur zeichnen, wenn das Spielfeld sichtbar ist (`IntersectionObserver`) und das Menü zu ist. |
| M2 | Bug | Der lokale Bestwert (`rudiLbBest`) blockiert Einträge, wenn der Server-Eintrag fehlt (z. B. nach dem Löschen von „Rudi-Fan“). | Kleine RPC `rudi_best(p_player)`, die den Bestwert beim Laden abgleicht. |
| M3 | Sicherheit | Über die API kann jeder beliebige Scores (bis 5 Mio.) eintragen und mit neuen IDs viele Einträge erzeugen. | Plausibilitätsgrenzen in `rudi_submit`, z. B. maximale Punkte pro Spielsekunde. Ein vollständiger Schutz ist ohne Server-Logik nicht möglich. |
| M4 | Clean Code | Datenbankschema, Policies und Funktion sind nicht im Repo. | `supabase/schema.sql` versionieren, damit die Datenbank reproduzierbar ist. |
| M5 | Datenschutz | Nickname und pseudonyme ID gehen an Supabase, Spielstände liegen im Browser. Es gibt keinen Hinweis dazu. | Kurzer Datenschutzhinweis im Menü bzw. unter dem Spiel. |

### Niedrig

| # | Bereich | Befund | Fix |
|---|---|---|---|
| N1 | Bug | Leertaste startet das Spiel auch, wenn man am Desktop zur Bestenliste gescrollt hat. Scrollen per Leertaste ist dann blockiert. | Tasten nur abfangen, wenn das Spielfeld sichtbar ist. |
| N2 | Bug | Android: Die Bildschirmtastatur bei der Namenseingabe verkleinert das Layout, die Szene springt. | `interactive-widget=resizes-visual` im Viewport-Meta-Tag. |
| N3 | Bug | Der Namensfilter im Browser entfernt Akzente (René → Ren), die Datenbank würde sie erlauben. | Filter auf alle Buchstaben (`\p{L}`) angleichen. |
| N4 | Bug | Wer den Namen innerhalb von 3 s nach dem Rekord ändert, bekommt einen Fehler (Server-Bremse). | Einmal nach 3 s automatisch wiederholen. |
| N5 | GitHub | Kein Favicon: Jeder Besuch erzeugt eine 404-Anfrage auf `/favicon.ico`. | `<link rel="icon">` auf das vorhandene Icon. |
| N6 | Perf | WebGL sucht Uniform-Positionen in jedem Frame neu (ca. 70 Lookups pro Frame). | Einmal pro Shader-Programm zwischenspeichern. |
| N7 | Green | Der Audio-Kontext läuft bei Pause und verstecktem Tab weiter. | `AC.suspend()` bei Pause bzw. Hidden, `resume()` beim Weiterspielen. |
| N8 | A11y | Das Burger-Menü ist kein echter Dialog: kein `role="dialog"`, Fokus bleibt nicht im Menü. | `role="dialog"`, `aria-modal`, Hintergrund mit `inert` sperren. |

### Struktur und Wartbarkeit (Clean Code)

| # | Befund | Empfehlung |
|---|---|---|
| S1 | 1.300 Zeilen in einer Datei, stark verdichteter Stil (mehrere Anweisungen pro Zeile, Kurz-Variablen wie `x`, `t`, `G`). Das stammt aus der Artefakt-Herkunft. Code-Reviews und Git-Diffs sind dadurch schwer lesbar. | Aufteilen in `index.html`, `css/style.css`, `js/game.js`, `js/leaderboard.js`, `js/audio.js` und lesbar formatieren. Kein Build-Tool nötig. |
| S2 | README enthält nur den Titel. | README mit Spiel-Link, lokalem Start, Architektur, Supabase-Setup und Deployment. |
| S3 | Keine automatische Prüfung bei Pull Requests. | Optional: GitHub Action mit HTML-Validierung und Smoke-Test (Playwright: Seite lädt, Spiel startet, keine JS-Fehler). |

## Messwerte

| Wert | Ergebnis |
|---|---|
| `index.html` | 175 KB, **60 KB gzip** |
| App-Icons + Manifest | 29 KB |
| Externe Requests beim Laden | Google Fonts (CSS + 2 Schriften), Supabase (1× Bestenliste) |
| Interne Render-Auflösung | 640×360 (quer) bzw. 432×bis 940 (hochkant) |
| JS-Fehler in Tests (Desktop, iPhone, iPad) | 0 |

## Umsetzungsstand

| Befund | Status |
|---|---|
| H1 Live-Stand | Pull Request nach `main` mit allen Änderungen |
| H2 Google Fonts | ✅ Schriften selbst gehostet (`fonts/`, 41 KB, vorgeladen), keine Drittanbieter-Requests außer Supabase |
| H3 Musik bei Stummschaltung | ✅ Sequencer läuft nur bei aktivem Ton und Musik |
| H4 120 Hz | ✅ Einstellung „Bildrate“ (60/120 Hz, Standard 120, `rudiFps`). 60 Hz begrenzt per `MIN_FRAME` 10,5 ms und spart Akku |
| H5 Score-Verlust | ✅ Warteschlange `rudiLbPend`, erneuter Versand beim Laden und bei `online` |
| M1 Leerlauf-Rendering | ✅ Nur bei sichtbarem Spielfeld (`IntersectionObserver`) und geschlossenem Menü |
| M2 Lokaler Bestwert | ✅ RPC `rudi_best`, Abgleich beim Laden |
| M3 Fake-Scores | ⏸ Bewusst zurückgestellt; Einträge bei Bedarf manuell löschen |
| M4 Schema im Repo | ✅ `supabase/schema.sql` |
| M5 Datenschutzhinweis | ✅ Abschnitt „Datenschutz“ unter dem Spiel bzw. im Menü |
| N1–N8 | ✅ Alle umgesetzt |
| S1 Struktur | ✅ CSS und JS in 1 + 8 Dateien, mit Prettier formatiert, Dateiköpfe und Glossar |
| S2 README | ✅ |
| S3 Automatische Prüfung | ✅ GitHub-Action: Prettier-Check + Smoke-Test (Desktop + iPhone) |

## Nachtrag 05.12.2026: Optimierungen

| # | Bereich | Umsetzung |
|---|---|---|
| O1 | Inhalt | Manifest-Beschreibung aktualisiert (10 Zonen bis Ku'damm), `lang: de` |
| O2 | Reichweite | Meta-Description, Canonical, Open-Graph- und Twitter-Tags, Vorschaubild `og-image.jpg` (1200×630, 72 KB) |
| O3 | PWA | Icons getrennt nach `any` und `maskable`; eigenes `icon-maskable-512.png` mit Motiv in der sicheren Zone |
| O4 | Green/Perf | Service Worker `sw.js`: offline spielbar, Wiederholungsbesuche ohne Netz-Wartezeit, Revalidierung per ETag (meist 304) |
| O5 | UX | Haptik bei Treffer, Game Over, Power-up und Schild (Android; Einstellung nur auf Touch-Geräten mit Vibration) |
| O6 | Clean Code | `game.js`, `sprites.js`, `scenery.js`, `zones-more.js` (je 1.800–2.650 Zeilen) in 21 Dateien unter `js/game/`, `js/sprites/`, `js/zones/` aufgeteilt (max. ca. 940 Zeilen). Verhalten unverändert: alle 10 Zonen pixelgleich (Render-Fingerabdruck vor/nach), Smoke-Test grün |
| O7 | Tests | Smoke-Test prüft zusätzlich den Offline-Start über den Service Worker |
| O8 | iOS | Rand unten in der Home-Bildschirm-App (iOS 26/27, WebKit-Bug 301108): `html` in der installierten App mindestens bildschirmhoch; Geräte-Info im Menü zur Diagnose |
| O9 | Mobile | Immer randloses Vollbild auf Touch-Geräten, logische Spielgröße folgt dem Seitenverhältnis |
| O10 | Grafik | Rudi: eigener Hals beim Sitzen, Halsband in allen Posen als Band von Kontur zu Kontur |
| O11 | PWA | App-Icons „Tag“ und „Nacht“ je nach Modus beim Hinzufügen, Favicon wechselt mit |
