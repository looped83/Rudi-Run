# Changelog

Alle nennenswerten Änderungen an Rudi-Run. Versionen folgen [Semantic Versioning](https://semver.org/lang/de/):
**Major** für grundlegende Umbauten, **Minor** für neue Inhalte und Features (Zonen, Outfits, Modi), **Patch** für Fehlerbehebungen und kleine Anpassungen.

## [1.1.2] – 2026-12-05

### Geändert

- Bestenliste lehnt Punktzahlen ab, die in keiner echten Runde erreichbar sind; solche Rekorde werden nicht erneut gesendet
- AUDIT.md auf den aktuellen Stand und die offenen Punkte gekürzt

## [1.1.1] – 2026-12-05

### Geändert

- Einstellungen stehen auf Tablet und Desktop nebeneinander, auf dem Handy weiter untereinander

## [1.1.0] – 2026-12-05

### Neu

- Hinweis „Neue Version laden“, sobald eine neue Version bereitsteht, statt erst beim übernächsten Öffnen
- Einstellung „Darstellung: Ruhig“: kein Bildschirmwackeln, keine Tempo-Streifen, kein Blinken, nur sanfte Blitze. Richtet sich anfangs nach der Systemeinstellung „Bewegung reduzieren“

### Geändert

- Versionsnummer im Menü besser lesbar

## [1.0.0] – 2026-12-05

Erste versionierte Fassung.

### Spiel

- Endless-Runner durch zehn Berliner Zonen von Kreuzberg bis zum Ku'damm, danach geht es von vorn los
- Missionen, Outfits (Mütze, Schal, Sonnenbrille, Krone), Power-ups und drei Leben
- Gemeinsame Top-10-Bestenliste (Supabase) mit Offline-Warteschlange
- Chiptune-Musik und Soundeffekte, Haptik auf Android

### Mobile und App

- Auf Touch-Geräten immer randloses Vollbild, hoch und quer
- Installierbar als Web-App, offline spielbar (Service Worker)
- App-Icons „Tag“ und „Nacht“ passend zum Hell-/Dunkelmodus beim Hinzufügen
- Fix für den Rand unten in der iOS-Home-Bildschirm-App (iOS 26/27)

### Grafik

- Rudi mit natürlichem Hals, Halsband in allen Posen
- Vorschaubild für geteilte Links (Open Graph)

### Technik

- Keine Abhängigkeiten, kein Build-Schritt, selbst gehostete Schriften
- Code aufgeteilt nach Zonen, Sprites und Spielablauf
- Automatische Prüfungen: Formatierung, Smoke-Test auf Desktop, iPhone, Android quer und offline
