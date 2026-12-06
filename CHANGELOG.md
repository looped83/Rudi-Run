# Changelog

Alle nennenswerten Änderungen an Rudi Runs. Versionen folgen [Semantic Versioning](https://semver.org/lang/de/):
**Major** für grundlegende Umbauten, **Minor** für neue Inhalte und Features (Zonen, Outfits, Modi), **Patch** für Fehlerbehebungen und kleine Anpassungen.

## [1.8.3] – 2026-12-06

### Geändert

- Handy-Menü: Der Schließen-Button sitzt genau dort, wo vorher der Burger-Button war (hoch und quer), statt etwas darüber oder darunter
- Bestenliste: Eigene Einträge werden nicht mehr hervorgehoben; der Spielstand speichert dafür auch keine Eintrags-IDs mehr
- Menü: kürzere Hinweistexte unter Einstellungen, Spielstand und Datenschutz

## [1.8.2] – 2026-12-06

### Behoben

- Nach einem Top-10-Lauf steht der erreichte Platz jetzt im Game-Over-Screen („Eingetragen als … auf Platz 2"); der Banner dafür war vom Game-Over-Screen verdeckt
- Banner überschreiben sich nicht mehr: Zonen-Effekt und „Mission geschafft!" erscheinen nacheinander statt nur einer von beiden
- Kein Ruckler mehr beim Zonenwechsel: Die nächste Zone wird in kleinen Schritten im Hintergrund vorbereitet
- Die Einstellung „60 Hz" begrenzt jetzt wirklich auf 60 Bilder pro Sekunde (vorher bis zu 95)

### Geändert

- Schnellerer Start und weniger Rechenlast: Zonengrafik etwa doppelt so schnell erzeugt, Licht auf Rudi, Tieren und Hindernissen etwa halb so teuer, Passanten im Hintergrund werden höchstens 30-mal pro Sekunde neu gezeichnet. Das Bild bleibt gleich
- Die Bestenliste lädt beim Zurückkehren in die App nur neu, wenn sie älter als eine Minute ist

## [1.8.1] – 2026-12-05

### Geändert

- Handy-Menü: keine Versionsnummer mehr oben neben „Rudi Runs“; sie steht weiter unter „Datenschutz“

## [1.8.0] – 2026-12-05

### Neu

- Spielstand-Code: Leckerlis, Rekord, Outfits, Missionen und Name werden automatisch gesichert. Mit dem Code aus dem Menü („Spielstand“) holst du deinen Stand nach dem Neuinstallieren oder auf einem anderen Gerät zurück, inklusive deiner Einträge in der Bestenliste

## [1.7.1] – 2026-12-05

### Behoben

- Handy-Menü: Outfit- und Power-up-Kacheln sind breiter, „Quietsche-Ente“ wird nicht mehr abgeschnitten

## [1.7.0] – 2026-12-05

### Geändert

- Bestenliste als Wettkampf um die Top 10: Jeder Lauf, der in die Top 10 kommt, wird ein eigener Eintrag und bleibt stehen. Ein besserer Lauf überschreibt den alten nicht mehr, und man kann mehrere Plätze belegen
- Nach dem Eintrag zeigt ein Banner den erreichten Platz
- Ein neuer Name gilt für künftige Läufe, bestehende Einträge behalten ihren Namen
- Bis zu fünf noch nicht gesendete Top-10-Läufe werden nachgereicht (offline oder ohne Namen); ein doppelt gesendeter Lauf wird nur einmal eingetragen

## [1.6.8] – 2026-12-05

### Geändert

- Menü: Die Power-ups erscheinen als reine Icons ohne Glas-Rahmen, etwas größer. Im Spiel bleibt der Rahmen zur besseren Erkennung

## [1.6.7] – 2026-12-05

### Behoben

- Der untere Bildrand wirkte beschlagen: kein Frost-Rand mehr unten, weniger Unschärfe unterhalb der Straße und keine Regenbogenkanten mehr am unteren Rand

## [1.6.6] – 2026-12-05

### Geändert

- Das Spiel heißt jetzt „Rudi Runs“: Titel, Startlogo („RUDI/RUNS“), App-Name, Menü, Vorschaubild und Links auf die neue Adresse

## [1.6.5] – 2026-12-05

### Geändert

- Level-Fortschritt: statt des kleinen Balkens unter den Punkten läuft jetzt eine dezente Linie mit Marker zwischen Punktestand und Menü
- Einheitlicher Look: feste Stufen für Schriftgrößen, Abstände (4-px-Raster), Ecken-Radien und Farben. Outfit- und Power-up-Kacheln, Fortschrittsbalken, Rahmen und Nebentexte sehen überall gleich aus
- Im Spiel sind Punkte-, Combo- und Rekord-Box gleich hoch
- Startscreen: Rekord, Leckerlis und nächstes Outfit stehen bündig über den Missionen; der Text zum nächsten Outfit ist derselbe wie im Menü

### Behoben

- „COMBO“ und die Power-up-Zeit blieben nach einem Sturz auf dem Game-Over-Screen stehen
- Das Level-Banner schien hinter der Pause durch

## [1.6.4] – 2026-12-05

### Geändert

- Handy: Die Power-ups stehen im Menü in einer Reihe, die man wie die Outfits seitlich wischt

## [1.6.3] – 2026-12-05

### Geändert

- Die Versionsnummer ist besser sichtbar: auf dem Handy als Badge oben im Menü neben „Rudi Runs“, am Desktop hervorgehoben unter dem Datenschutz-Hinweis

## [1.6.2] – 2026-12-05

### Behoben

- iPhone: Nach dem Zurückkehren vom Homescreen war das Bild verschmiert und verfärbt. Die WebGL-Effekte werden im Hintergrund jetzt freigegeben und beim Zurückkommen neu aufgebaut; hat iOS die zwischengespeicherte Grafik gelöscht, lädt das Spiel einmal neu statt kaputt weiterzulaufen

## [1.6.1] – 2026-12-05

### Behoben

- Handy: Wischen zum Homescreen startete eine Runde. Start und Weiterspielen reagieren jetzt nur auf einen echten Tipp (loslassen an derselben Stelle); im Spiel springt Rudi weiterhin sofort beim Berühren

## [1.6.0] – 2026-12-05

### Neu

- Rekord-Flagge: Eine goldene Fahne mit „REKORD“ steht dort, wo dein weitester Lauf geendet hat. Läufst du daran vorbei, gibt es Konfetti und „Weiter als je zuvor!“
- Eigene Musik für jede Zone: Techno am Spreeufer, luftige Klänge auf dem Tempelhofer Feld, Fanfare am Brandenburger Tor, Swing mit Walking Bass auf der Museumsinsel, Punk an der East Side Gallery, Ska im Mauerpark, Synthwave am Potsdamer Platz und Disco auf dem Ku'damm

## [1.5.0] – 2026-12-05

### Neu

- Start ohne Unterbrechung: „Los geht's“ macht aus dem Lauf im Hintergrund direkt die Runde. Rudi, Kulisse und Passanten laufen einfach weiter, das Menü blendet aus, Punkte, Herzen und Level-Anzeige blenden ein
- Hindernisse, die beim Start schon auf Rudi zukommen, springt er noch selbst (höchstens 2 Sekunden); sie kosten nie ein Leben. Das erste eigene Hindernis ist mindestens 2 Sekunden entfernt

### Geändert

- Handy und Tablet: Ton und Musik sitzen jetzt im Burger-Menü oben neben dem Schließen-Knopf, der Pause-Knopf unten rechts in der Ecke (in Daumennähe); oben im Spiel bleibt nur das Menü. Am Desktop (ohne Burger-Menü) bleibt alles oben rechts

### Behoben

- Level-Anzeige überlagerte Punktestand, Zonen-Balken, Power-up-Zeit, Rekord und Herzen; sie steht jetzt immer darunter

## [1.4.0] – 2026-12-05

### Neu

- Sechstes Power-up: Hundepfeife, alles läuft 6 Sekunden in Zeitlupe
- Zehntes Outfit: Basecap für 2000 Leckerlis, damit das Outfit-Raster auf dem Desktop voll ist (5 × 2)

### Geändert

- Power-ups und „So spielst du“ im Menü als Karten im Outfit-Stil: Icon über Text, Überschrift und Text jeweils einzeilig; Handy 2 Spalten, Tablet 3, Desktop alle 6 Power-ups in einer Reihe
- Größere Herzen in der Kachel „3 Leben“
- Alle Outfits überarbeitet: sitzen jetzt fest auf dem Kopf und folgen der Kopfneigung; Schal und Fliege sitzen am Halsband, Kopfhörer auf dem Ohr, Krone, Partyhut und Heiligenschein neu gezeichnet

### Behoben

- Menü auf dem Handy: Kopfzeile mit mehr Abstand zur Statusleiste, damit iOS dort nichts mehr überblendet

## [1.3.1] – 2026-12-05

### Behoben

- iPhone: Kein Musik-Player mehr auf dem Sperrbildschirm. Die Audio-Sitzung wurde bei jedem Tippen auf „Wiedergabe“ umgestellt; jetzt bleibt sie auf „Umgebung“, und der Ton wird bei Stummschaltung, Pause, gesperrtem Handy und kurz nach Spielende komplett beendet

## [1.3.0] – 2026-12-05

### Neu

- Neuer Startbildschirm: zentriertes Logo mit Rudi im gewählten Outfit neben „RUDI/RUN“, großer „Los geht's“-Button
- Rekord, Leckerli-Konto und Fortschritt zum nächsten Outfit auf Start- und Game-over-Bildschirm
- Missionen zeigen ihre Belohnung
- Vorschau-Modus: Hinter dem Startbildschirm läuft Rudi von selbst durch Kreuzberg (lautlos, ca. 30 Bilder pro Sekunde, nicht in der Darstellung „Ruhig“)

### Geändert

- Punkte, Rekord und Leben erscheinen erst im Spiel
- Kulisse auf dem Startbildschirm heller, kein zweiter sitzender Rudi mehr auf der Straße

## [1.2.0] – 2026-12-05

### Neu

- Jede Zone hat eine eigene Besonderheit, angekündigt beim Betreten: Ballsaison am Spreeufer, Rückenwind auf dem Tempelhofer Feld, Rushhour am Alex, Touristengruppen am Brandenburger Tor, goldene Leckerlis auf der Museumsinsel, Leckerli-Kunst an der East Side Gallery, Socken-Flohmarkt im Mauerpark, Gegenwind am Potsdamer Platz und Power-up-Shopping am Ku'damm
- Doppel-Hindernisse: zwei Hindernisse direkt hintereinander, immer mit genug Platz zum Landen und Abspringen
- Fortschrittsbalken im HUD bis zur nächsten Zone
- Vier neue Outfits: Fliege, Kopfhörer, Partyhut und Heiligenschein (bis 7000 Leckerlis)
- 14 neue Missionen, z. B. eine ganze Runde durch Berlin, Läufe ohne Treffer, Socken, Bälle und Doppelsprünge; schwerere Missionen bringen mehr Leckerlis

### Geändert

- Das Spiel wird auch nach dem Tempolimit noch schwerer: ab dem Brandenburger Tor kommen Hindernisse dichter, jede weitere Runde durch Berlin ist etwas schneller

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
