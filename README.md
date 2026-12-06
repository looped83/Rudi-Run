# Rudi Runs

A pixel-art endless runner through Berlin. Rudi the dog runs through ten zones, from Kreuzberg to the Ku'damm, then starts over. The game itself is in German.

**[Play in the browser](https://looped83.github.io/Rudi-Runs/)**, free, no sign-up. Can be added to the home screen and played offline.

![Rudi runs through Kreuzberg under the elevated U-Bahn at dusk](.github/screenshot.webp)

## Features

- Ten Berlin zones with their own skyline, street life, music and effects
- Power-ups, missions and outfits bought with collected treats
- Shared Top 10 leaderboard
- Progress backup with a personal save code, restorable on any device
- Keyboard and touch, phones in portrait and landscape
- Calm mode without shaking and flashing (follows the system's reduce-motion setting)

## Tech

Plain HTML, CSS and JavaScript: no framework, no runtime dependencies, no build step. Rendering runs on a 2D canvas with optional WebGL post-processing and a 2D fallback. A service worker makes the game playable offline. The leaderboard and backup use Supabase.

## Run locally

The page needs a simple web server, because `file://` blocks the network requests:

```bash
python3 -m http.server 8000   # or: npx serve .
# → http://localhost:8000
```

## Development

### Project structure

| Path | Contents |
|---|---|
| `index.html` | Markup and meta tags, loads CSS and scripts |
| `css/style.css` | All styling, mobile-first |
| `js/core.js` | Shared state, storage helper, drawing basics; explains the engine's short names |
| `js/zones/` | One file per zone plus shared drawing helpers |
| `js/scenery.js` | Zone list, layer cache, parallax, sky and effects |
| `js/view.js` | WebGL post-processing and layout |
| `js/sprites/` | Sprite pipeline, Rudi, obstacles, animals and passers-by |
| `js/game/` | Game state and update, drawing, HUD and missions, street life, game loop |
| `js/audio.js` | Sound effects, chiptune music, haptics |
| `js/leaderboard.js`, `js/save.js` | Leaderboard and progress backup |
| `js/ui.js` | Input, settings, menu, start |
| `sw.js` | Service worker for offline play |
| `supabase/` | Database schema |
| `tests/smoke.js` | End-to-end smoke test, network mocked |

### Conventions

The scripts are classic scripts loaded with `defer` in a fixed order and share one global scope. Top-level names must be unique, and top-level code may only use names from files loaded earlier. Keep the order in `index.html`. A new zone needs a file in `js/zones/`, a script tag before `scenery.js` and an entry in the zone list `ZN`.

### Checks

```bash
npm install --no-save playwright prettier@3
npx playwright install chromium
npx prettier --check "js/**/*.js" sw.js "css/*.css" index.html   # formatting
node tests/smoke.js                                               # desktop, phone, offline
```

Both run automatically on every pull request and push to `main`.

### Versioning and releases

[Semantic Versioning](https://semver.org/). The version lives in `js/core.js` (`VERSION`) and is shown at the bottom of the menu.

1. Raise `VERSION`: patch for fixes, minor for new content and features, major for fundamental rework.
2. Add a section `## [x.y.z] – YYYY-MM-DD` at the top of `CHANGELOG.md`.
3. Merge. A workflow creates the GitHub release from the changelog section.

The checks fail if `VERSION` and the newest changelog entry don't match.

## Privacy

No cookies, no tracking, no third-party services except Supabase (EU). Settings stay in the browser. For the leaderboard and the progress backup, Supabase receives the player name, scores, game progress, a random player ID and the start time of each round. The backup can only be retrieved with the player's save code. As with any website, the host (GitHub Pages) and Supabase see the IP address. In the game, "Datenschutz" in the menu explains this to players, and "Meine Daten löschen" deletes everything stored for the player.

## License

Code: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `fonts/OFL.txt`).
