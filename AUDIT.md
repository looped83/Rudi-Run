# Rudi Runs – Audit

Stand: 05.12.2026 (Version 1.1.2). Was umgesetzt wurde, steht im [CHANGELOG](CHANGELOG.md). Das
ausführliche Erst-Audit mit allen Befunden (H1–H5, M1–M5, N1–N8, S1–S3, alle erledigt) liegt in
der Git-Historie dieser Datei.

## Stand

- **Schlank:** keine Frameworks, keine Abhängigkeiten zur Laufzeit, kein Build-Schritt. JavaScript
  ca. 100 KB gzip, Schriften selbst gehostet (64 KB), keine Drittanbieter-Requests außer Supabase.
- **Sparsam:** Zonen-Grafiken werden erst bei Bedarf bzw. im Leerlauf erzeugt, Rendering nur bei
  sichtbarem Spielfeld, Musik und Audio-Kontext ruhen bei Stille und Pause, 60/120 Hz wählbar.
- **Start:** spielbereit nach ca. 1,7 s auf einem simulierten Mittelklasse-Handy (4× gedrosselte
  CPU, ohne Netz). Gut die Hälfte davon ist die Grafik der ersten Zone.
- **Offline und Updates:** Service Worker mit Stale-while-revalidate, Hinweis „Neue Version
  laden“, sobald eine neue `VERSION` bereitsteht.
- **Sicherheit:** Bestenliste mit RLS, Schreiben nur über `rudi_run` (Eingaben geprüft, nur Top-10-Läufe,
  3-Sekunden-Bremse, Plausibilitätsgrenze), Spieler-ID nicht öffentlich lesbar,
  Spielstand-Sicherung nur über `rudi_save`/`rudi_load` (Code nur als Hash gespeichert), Namen nur per
  `textContent`.
- **Qualität:** Prettier-Check und Smoke-Test (Desktop, iPhone, Android quer, Offline) in jeder
  Pull Request, Releases automatisch aus `VERSION` und CHANGELOG.

## Offene Punkte

| Bereich | Punkt | Einschätzung |
|---|---|---|
| Sicherheit | Die Plausibilitätsgrenze in `rudi_run` stoppt einfache Fälschungen (z. B. 5 Mio. Punkte ohne Zone und Leckerlis). Wer die Formel kennt, kann Zone und Leckerlis mitfälschen. | Echter Schutz bräuchte eine serverseitige Laufzeitmessung pro Runde (zusätzlicher Aufruf bei jedem Start, offline nicht möglich). Bis dahin: Einträge bei Bedarf manuell löschen. |
| Performance | Die erste Zone kostet beim Start den größten Teil der Rechenzeit (`texturize`, `snowShade`). | Nur mit sichtbaren Grafik-Änderungen deutlich schneller. Kein Handlungsbedarf. |
