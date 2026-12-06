# Rudi Runs – Audit

Stand: 06.12.2026 (Version 1.8.8). Was umgesetzt wurde, steht im [CHANGELOG](CHANGELOG.md). Das
ausführliche Erst-Audit mit allen Befunden (H1–H5, M1–M5, N1–N8, S1–S3, alle erledigt) liegt in
der Git-Historie dieser Datei.

## Stand

- **Schlank:** keine Frameworks, keine Abhängigkeiten zur Laufzeit, kein Build-Schritt. JavaScript
  ca. 100 KB gzip, Schriften selbst gehostet (64 KB), keine Drittanbieter-Requests außer Supabase.
- **Sparsam:** Die nächste Zone wird ab der Hälfte der aktuellen in kleinen Schritten im Leerlauf
  erzeugt (kein Ruckler beim Zonenwechsel), Rendering nur bei sichtbarem Spielfeld (Runde pausiert
  auch beim Wegscrollen), Bestenliste lädt im Menü nur nach, wenn sie älter als 30 s ist, Musik und
  Audio-Kontext ruhen bei Stille und Pause, 60 Hz (echte Begrenzung) oder volle Bildrate wählbar.
  Pro Frame keine neuen Listen für Partikel, Hindernisse und Items; das HUD ändert das DOM nur bei
  neuen Werten.
- **Start:** spielbereit nach ca. 1,2 s auf einem simulierten Mittelklasse-Handy (4× gedrosselte
  CPU, ohne Netz, vorher ca. 1,6–1,8 s). Körnung und Schnee der Zonen entstehen direkt in den
  Pixeldaten statt über zehntausende `fillRect`-Aufrufe.
- **Post-Processing (WebGL):** Mondstrahlen in ¼-Auflösung, Nebel- und Frost-Rauschen nur dort,
  wo es sichtbar ist, keine Allokationen pro Frame. Im Software-Rendering ca. 40–45 % weniger Zeit
  (Desktop 32 → 19 ms, Handy 50 → 27 ms). Nebel- und Spur-Ebenen werden nur in ihrem Band gezeichnet.
- **Sprites:** Rudi, Tiere und Passanten werden pro Frame aus Vektoren gepixelt und per Normal-Map
  beleuchtet (CPU). Die Lichtrechnung ist optimiert (gleiches Ergebnis, ca. halbe Zeit), die
  Canvases sind als `willReadFrequently` markiert, Passanten werden höchstens 30× pro Sekunde
  neu gepixelt. Vorgerenderte und Live-Sprites teilen sich eine Pixel-Routine (`pixCore`), der
  Farb-Cache gilt je Palette.
- **Offline und Updates:** Service Worker mit Stale-while-revalidate, Hinweis „Neue Version
  laden“, sobald eine neue `VERSION` bereitsteht.
- **Netz:** Supabase-Aufrufe laufen über einen Helfer mit 10-s-Timeout; eine hängende Verbindung
  blockiert Bestenliste und Sicherung nicht mehr.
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
| Performance | Die Sprite-Pipeline (Pixeln und Licht pro Frame auf der CPU) ist der größte Posten je Frame. | Weiter nur mit Umbau auf WebGL-Shader oder vorberechnete Animationsphasen deutlich schneller. Kein akuter Handlungsbedarf. |
