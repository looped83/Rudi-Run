# Changelog

All notable changes to Rudi Runs. Versions follow [Semantic Versioning](https://semver.org/):
**major** for fundamental rework, **minor** for new content and features (zones, outfits, modes), **patch** for bug fixes and small adjustments. In-game texts are German; they are quoted as they appear, with a translation where it helps.

## [1.13.1] – 2026-12-06

### Changed

- The start, pause and game-over screens rest after a minute without a tap or key: the attract run behind the start screen, the scene behind the game-over screen and the overlay's Rudi keep their last picture instead of drawing on for nobody. The next tap or key brings them back where they stopped; a tap on the start screen still starts the round at once. Saves battery when the game is left open
- The score in the HUD is written like everywhere else in the game, with a dot between thousands ("12.345")

### Fixed

- Menu, settings and name fields: a click or key outside a round no longer opens a sound context of its own (one per click, closed again 2,5 s later, on iOS with a brief media player on the lock screen); sound starts with the round, the sound buttons and Rudi's bark
- Offline after the very first visit: the bold menu font (DM Sans 600) and the maskable app icons are now stored when the game is installed for offline play, not only after a second visit

### Internal

- One number formatter for all numbers instead of a new one per call (the HUD score changes many times a second)
- Pictures outside the game (menu, overlay, mission cards, outfit thumbnails) are drawn through one helper, `onCanvas`, which gives the game its drawing context and time back, also after an error
- Duplicate comment block in `js/game/hud.js` removed

## [1.13.0] – 2026-12-06

### Changed

- Phones and tablets: record, treats and the progress to the next outfit leave the start and game-over screens, which leaves room for the missions and the button. They now sit in the menu: the record above the Top 10, the treats in the head of "Rudis Outfits"
- Menu: the Top 10 opens with the player's own record ("Dein Rekord") and its place, the place it would reach, or how far it is to place 10 ("noch 1.179 bis Platz 10")
- Menu, "Rudis Outfits": the account with a treat in the pixel font; above the outfits Rudi in the next outfit with the treats still missing and the bar; on phones the row of outfits opens at the last one unlocked, the next one beside it
- Game over: the round's points and treats in big pixel type side by side under the title, the points in gold and glowing at a new record; a run in the Top 10 adds its place as a third number in gold ("#3", "Platz") that lands like a stamp with a ring of pixel sparks and keeps glowing, with a short fanfare, a happy Rudi, a vibration on Android and, unless it is a record, the title "Ab in die Top 10!". The line with zone, socks and mission bonus is gone, and Rudi is a little smaller so everything fits, also on the iPhone SE
- Missions on start, pause and game over: the title "Missionen" centred, without the treats earned or still open beside it (each card shows its reward)
- The CRT scanlines lie over the game picture only: buttons, mission cards, stats and banners have clean, flat surfaces again
- Game over on desktop: record and treat account are no longer shown a second time below the round's big numbers; only the way to the next outfit stays there
- The name for the Top 10 moves from the game-over screen ("Eingetragen als …") into the menu under "Spielstand", above the save code, and can be changed there; after the first Top-10 run without a name the game still asks for one

### Added

- A small orange mark on the menu button when an outfit was unlocked and not seen in the menu yet
- Outfits locked and unlocked tell apart at a glance: locked ones have no card, a dashed frame, only Rudi's silhouette and a lock with the price; unlocked ones a check in the corner and "Anziehen" (put on); the one worn a gold frame, gold check and "Angezogen"

### Removed

- Game over: the "Teilen" (share) button; "Nochmal laufen" stands alone

### Fixed

- Zone missions on the start screen: the best is the farthest run ever, also from rounds before the mission came up or before 1.12.0, so a player who got to level 5 sees "Best 5/7", no longer "1/7". A level never left shows "–" (Kreuzberg, level 1, is no progress)
- Missions are always goals still to reach: a zone already reached on the farthest run or a score below the record no longer comes up, and such missions still active are swapped for new ones when the game opens. Only if no other mission is left does one come back

## [1.12.0] – 2026-12-06

### Changed

- Missions on the start screen, in the pause and after a round are three cards instead of a text list: a pixel picture from the game (treat, E-scooter, ball, sock, bike, map pin for zones …), the goal in big type ("15", "5×", "LEVEL 5" with the place below for zone goals, counted like the zone banner; "Sauber" for runs without a hit, "Runde" for the lap through Berlin), a short label, a progress bar and the reward along the bottom edge. The header shows what is still to win ("bis zu +150 Leckerlis") or, after the round, what was earned ("+50 verdient")
- Missions done glow gold and get a stamp; after the round the cards light up one after the other and the stamp pops on, then each turns over and comes back as the mission that takes its place, marked "NEU". The calm picture keeps the glow and stamp still and fades instead of turning
- Short phones in portrait (iPhone SE): smaller start logo and card pictures, so the start screen fits
- Phones in landscape: the cards sit in one low row (picture, goal, progress, reward)

### Added

- Best value per mission: the start screen shows how close the best attempt came ("Best 9/15"), the pause and the end of a round show the current round. Kept on the device and in the cloud save; a mission done leaves the list

### Fixed

- Closing or cancelling the share sheet after a round no longer starts the next round: iOS passed the closing tap on to the game. No tap starts a round while the sheet is open or just after it closed

## [1.11.0] – 2026-12-06

### Added

- Rudi above the title shows how things stand: in the pause he lies on the ground asleep with z's rising ("Rudi macht ein kurzes Nickerchen", Rudi takes a short nap), after a new record he hops for joy with his tongue out and golden sparks, after a crash he lies flat, dazed, with stars circling his head. On the start screen he sits as before. The calm picture keeps him on the ground and the z's and stars still

### Fixed

- Overlay titles: tighter word spacing, so "Autsch, Rudi!" or "wie 'ne" no longer look like a double space after the comma or apostrophe of the pixel font

## [1.10.0] – 2026-12-06

### Added

- Menu bar on phones and tablets: Rudi's head, small and in pixel art, in front of the title, which now has the look of the start logo (RUDI RUNS in gold with the same shadow)
- Easter egg: above the version Rudi lies on the ground asleep, small z's rising. A tap wakes him: he lifts his head, barks "Wuff!", hops and dozes off again. He wears the chosen outfit; the calm picture keeps him still

### Changed

- Pause and game over on tablets and desktop: Rudi sits above the title, both centred; only phones in landscape keep them side by side
- Menu: the version sits centred below the last box, no longer inside "Datenschutz" (privacy), in the arcade look of the share button (yellow on night blue, square frame, hard shadow)

## [1.9.0] – 2026-12-06

### Added

- Game over: "Teilen" (share) sends the result with a link, in the phone's share sheet; where there is none, the text is copied
- Game over: below the result, how many points are missing for the Top 10 ("Noch 1.240 Punkte bis in die Top 10")
- Menu, "Datenschutz" (privacy): "Meine Daten löschen" (delete my data) removes the player's leaderboard entries and cloud save, and resets the progress on the device; settings stay

### Changed

- Leaderboard: every round registers with the database when it starts. Only rounds it knows reach the Top 10, and zone, treats and score are checked against the time the round ran, so a forged score can no longer be sent in a second. A round started without a connection does not count for the Top 10, and the game-over screen says so
- Scores, records and treats are shown with a thousands separator (12.345), as in the leaderboard
- The privacy notice says that the host (GitHub) and Supabase see the IP address; the GitHub link for deletion requests gives way to the button

## [1.8.9] – 2026-12-06

### Changed

- "Neue Version laden" (load new version) sits at the bottom edge of the screen, centred and clear of the safe area, instead of between the missions and the start button. While it shows, the overlay keeps room for it, so it never covers the start button, also on phones in landscape
- The button has the arcade look of the game: pixel font, yellow on night blue, a square yellow frame and the hard shadow of the start button

## [1.8.8] – 2026-12-06

### Fixed

- Touch: a tap just beside the menu button on the game-over screen no longer starts a new round that the menu then pauses at once (it came back as "Pause" with "Weiterspielen" instead of the game-over screen). Taps close to any button on the start, pause and game-over screens now count for nothing; the browser may still pass the click on to the button

## [1.8.7] – 2026-12-06

### Fixed

- Desktop: a round pauses when the game is scrolled out of view (down to the menu), instead of running on unseen until Rudi crashes
- Landing now shakes some of the snow off Rudi's back, as intended; the check for it could never fire
- Leaderboard and cloud save give up after 10 seconds on a hanging connection, instead of waiting forever with "lädt …" (loading)
- Pigeon and crow get the grey and blue-grey outline meant for them; the live sprite ignored it and drew Rudi's brown one
- Sprite colours: the colour cache is kept per palette; before, creatures of the same size shared one and could pick up colours from each other's palette

### Changed

- Lighter post-processing: the moon rays are computed at a quarter of the resolution, fog and frost noise only where they show, and no buffers are created per frame. In tests about 40 % less post-processing time per frame
- Fog and the lane layer are only drawn in the rows where they are visible
- Faster start (about 0.4 s on a slow phone): the world is set up once and the first picture drawn once, no extra redraws
- The menu reloads the Top 10 only if the list is older than 30 seconds
- Leaner code: the live and the pre-rendered sprites share one pixel routine, dead code removed

## [1.8.6] – 2026-12-06

### Removed

- Speech bubbles in the background: passers-by no longer call out sayings, and the U-Bahn no longer shows "ZURÜCKBLEIBEN BITTE!". The tiny text was unreadable

## [1.8.5] – 2026-12-06

### Changed

- Start screen: the run in the background loops through Kreuzberg without a seam; no more flash when it starts over, and it no longer gets darker before jumping back
- Less work on the start screen: the next zone is no longer prepared while the start screen is showing
- A round started from the start screen begins at dusk, like every other round

## [1.8.4] – 2026-12-06

### Changed

- Leaderboard: no more "live" label next to "Top 10"; only a loading or connection problem is still shown there

## [1.8.3] – 2026-12-06

### Changed

- Phone menu: the close button sits exactly where the burger button was (portrait and landscape), instead of slightly above or below it
- Leaderboard: your own entries are no longer highlighted; the cloud save no longer stores entry IDs for this either
- Menu: shorter hint texts under settings, save code and privacy

## [1.8.2] – 2026-12-06

### Fixed

- After a Top 10 run, the place reached now shows on the game-over screen ("Eingetragen als … auf Platz 2"); the banner for it was hidden behind the game-over screen
- Banners no longer overwrite each other: the zone effect and "Mission geschafft!" (mission complete) appear one after the other instead of only one of them
- No more stutter when entering a new zone: the next zone is prepared in small steps in the background
- The "60 Hz" setting now really caps the game at 60 frames per second (up to 95 before)

### Changed

- Faster start and less load: zone graphics are built about twice as fast, lighting on Rudi, animals and obstacles costs about half as much, passers-by in the background are redrawn at most 30 times per second. The picture stays the same
- When returning to the app, the leaderboard only reloads if it is older than a minute

## [1.8.1] – 2026-12-05

### Changed

- Phone menu: no version number at the top next to "Rudi Runs" any more; it is still shown under "Datenschutz" (privacy)

## [1.8.0] – 2026-12-05

### Added

- Save code: treats, record, outfits, missions and name are backed up automatically. With the code from the menu ("Spielstand") you get your progress back after reinstalling or on another device, including your leaderboard entries

## [1.7.1] – 2026-12-05

### Fixed

- Phone menu: outfit and power-up tiles are wider, "Quietsche-Ente" (squeaky duck) is no longer cut off

## [1.7.0] – 2026-12-05

### Changed

- The leaderboard is a competition for the Top 10: every run that makes the Top 10 becomes its own entry and stays. A better run no longer overwrites the old one, and one player can hold several places
- After the entry, a banner shows the place reached
- A new name applies to future runs; existing entries keep their name
- Up to five Top 10 runs that were not sent yet (offline or without a name) are submitted later; a run sent twice is only entered once

## [1.6.8] – 2026-12-05

### Changed

- Menu: the power-ups appear as plain icons without the glass frame, slightly larger. In the game the frame stays, for better recognition

## [1.6.7] – 2026-12-05

### Fixed

- The bottom edge of the picture looked fogged: no frost edge at the bottom any more, less blur below the street and no rainbow fringes along the bottom edge

## [1.6.6] – 2026-12-05

### Changed

- The game is now called "Rudi Runs": title, start logo ("RUDI/RUNS"), app name, menu, preview image and links to the new address

## [1.6.5] – 2026-12-05

### Changed

- Level progress: instead of the small bar below the score, a subtle line with a marker now runs between the score and the menu
- Consistent look: fixed steps for font sizes, spacing (4 px grid), corner radii and colours. Outfit and power-up tiles, progress bars, borders and secondary texts look the same everywhere
- In the game, the score, combo and record boxes are the same height
- Start screen: record, treats and next outfit are aligned above the missions; the text about the next outfit is the same as in the menu

### Fixed

- "COMBO" and the power-up timer stayed on the game-over screen after a fall
- The level banner showed through behind the pause screen

## [1.6.4] – 2026-12-05

### Changed

- Phone: the power-ups in the menu sit in one row that you swipe sideways, like the outfits

## [1.6.3] – 2026-12-05

### Changed

- The version number is easier to see: on phones as a badge at the top of the menu next to "Rudi Runs", on desktop highlighted below the privacy notice

## [1.6.2] – 2026-12-05

### Fixed

- iPhone: after returning from the home screen, the picture was smeared and discoloured. The WebGL effects are now released in the background and rebuilt on return; if iOS has discarded the cached graphics, the game reloads once instead of carrying on broken

## [1.6.1] – 2026-12-05

### Fixed

- Phone: swiping to the home screen started a round. Starting and resuming now only react to a real tap (released at the same spot); during a round Rudi still jumps as soon as you touch the screen

## [1.6.0] – 2026-12-05

### Added

- Record flag: a golden flag with "REKORD" stands where your longest run ended. Run past it for confetti and "Weiter als je zuvor!" (further than ever)
- Its own music for every zone: techno at Spreeufer, airy sounds on Tempelhofer Feld, a fanfare at Brandenburger Tor, swing with a walking bass on Museumsinsel, punk at East Side Gallery, ska in Mauerpark, synthwave at Potsdamer Platz and disco on the Ku'damm

## [1.5.0] – 2026-12-05

### Added

- Seamless start: "Los geht's" (let's go) turns the run in the background straight into the round. Rudi, scenery and passers-by keep going, the menu fades out, score, hearts and level display fade in
- Obstacles already heading for Rudi at the start are jumped automatically (for at most 2 seconds); they never cost a life. The first real obstacle is at least 2 seconds away

### Changed

- Phones and tablets: sound and music now sit in the burger menu at the top next to the close button, the pause button in the bottom right corner (within thumb reach); only the menu stays at the top of the game. On desktop (no burger menu) everything stays at the top right

### Fixed

- The level display covered the score, zone bar, power-up timer, record and hearts; it now always sits below them

## [1.4.0] – 2026-12-05

### Added

- Sixth power-up: dog whistle, everything runs in slow motion for 6 seconds
- Tenth outfit: baseball cap for 2000 treats, so the outfit grid on desktop is full (5 × 2)

### Changed

- Power-ups and "So spielst du" (how to play) in the menu as cards in the outfit style: icon above text, heading and text each on one line; 2 columns on phones, 3 on tablets, all 6 power-ups in one row on desktop
- Larger hearts in the "3 Leben" (3 lives) tile
- All outfits reworked: they now sit firmly on the head and follow its tilt; scarf and bow tie sit on the collar, headphones on the ear, crown, party hat and halo redrawn

### Fixed

- Phone menu: more space between the header and the status bar, so iOS no longer fades anything there

## [1.3.1] – 2026-12-05

### Fixed

- iPhone: no more music player on the lock screen. The audio session was switched to "playback" on every tap; it now stays on "ambient", and sound is shut down completely when muted, paused, with the phone locked and shortly after the game ends

## [1.3.0] – 2026-12-05

### Added

- New start screen: centred logo with Rudi in the chosen outfit next to "RUDI/RUN", large "Los geht's" (let's go) button
- Record, treat balance and progress to the next outfit on the start and game-over screens
- Missions show their reward
- Preview mode: behind the start screen, Rudi runs through Kreuzberg on his own (silent, about 30 frames per second, not with the "Ruhig" (calm) display)

### Changed

- Score, record and lives only appear during a round
- Brighter scenery on the start screen, no second Rudi sitting on the street any more

## [1.2.0] – 2026-12-05

### Added

- Every zone has its own feature, announced on entry: ball season at Spreeufer, tailwind on Tempelhofer Feld, rush hour at Alex, tourist groups at Brandenburger Tor, golden treats on Museumsinsel, treat art at East Side Gallery, sock flea market in Mauerpark, headwind at Potsdamer Platz and power-up shopping on the Ku'damm
- Double obstacles: two obstacles right after each other, always with enough room to land and take off
- Progress bar in the HUD up to the next zone
- Four new outfits: bow tie, headphones, party hat and halo (up to 7000 treats)
- 14 new missions, e.g. a full lap through Berlin, runs without a hit, socks, balls and double jumps; harder missions earn more treats

### Changed

- The game keeps getting harder after the speed limit: from Brandenburger Tor on, obstacles come closer together, and every further lap through Berlin is a little faster

## [1.1.2] – 2026-12-05

### Changed

- The leaderboard rejects scores that no real round can reach; such records are not sent again
- AUDIT.md trimmed to the current state and open items

## [1.1.1] – 2026-12-05

### Changed

- Settings sit side by side on tablets and desktop, still stacked on phones

## [1.1.0] – 2026-12-05

### Added

- "Neue Version laden" (load new version) prompt as soon as a new version is available, instead of only on the next-but-one launch
- "Darstellung: Ruhig" (display: calm) setting: no screen shake, no speed streaks, no blinking, only soft flashes. Follows the system's "reduce motion" setting at first

### Changed

- Version number in the menu easier to read

## [1.0.0] – 2026-12-05

First versioned release.

### Game

- Endless runner through ten Berlin zones from Kreuzberg to the Ku'damm, then it starts over
- Missions, outfits (beanie, scarf, sunglasses, crown), power-ups and three lives
- Shared Top 10 leaderboard (Supabase) with an offline queue
- Chiptune music and sound effects, haptics on Android

### Mobile and app

- Always borderless full screen on touch devices, portrait and landscape
- Installable as a web app, playable offline (service worker)
- "Day" and "night" app icons matching light/dark mode when added
- Fix for the bottom edge in the iOS home screen app (iOS 26/27)

### Graphics

- Rudi with a natural neck, collar in every pose
- Preview image for shared links (Open Graph)

### Tech

- No dependencies, no build step, self-hosted fonts
- Code split into zones, sprites and game flow
- Automated checks: formatting, smoke test on desktop, iPhone, Android landscape and offline
