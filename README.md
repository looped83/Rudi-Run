# Rudi Runs

A pixel-art endless runner through Berlin: Rudi the dog runs through ten zones, from Kreuzberg via Spreeufer, Tempelhofer Feld, Alex, Brandenburger Tor, Museumsinsel, East Side Gallery, Mauerpark and Potsdamer Platz to the Ku'damm, then starts over. With a shared Top 10 leaderboard, missions, outfits and power-ups. The game itself is in German.

![Rudi runs through Kreuzberg under the elevated U-Bahn at dusk](.github/screenshot.webp)

## Project structure

| Path | Contents |
|---|---|
| `index.html` | Markup, meta/Open Graph tags, loads CSS and scripts |
| `css/style.css` | All styling (mobile-first, desktop from `hover:hover` + `pointer:fine`; touch devices always borderless full screen) |
| `js/core.js` | DOM references, shared state, `store` (localStorage), basic drawing functions |
| `js/zones/helpers.js` | Drawing helpers shared by the zones (skyline, palaces, street lamps, trees …) |
| `js/zones/*.js` | One file per zone (`kreuzberg.js` … `kudamm.js`), each `zXxx(port)` with layers and animations |
| `js/scenery.js` | Zone list `ZN`, layer building and cache, parallax, zone dynamics, sky and effects |
| `js/view.js` | WebGL post-processing with 2D fallback, `layout()` |
| `js/sprites/pixel.js` | Sprite pipeline (vector → pixel art), lighting with normal maps |
| `js/sprites/rudi.js` | Rudi's rig, animation and outfits |
| `js/sprites/obstacles.js` | Obstacles: palettes, sprites (`SPR`), types and hitboxes (`OB`) |
| `js/sprites/creatures.js` | Animated animals and passers-by (`LV`) |
| `js/audio.js` | Sound effects, chiptune sequencer (Web Audio) and haptics (`buzz`) |
| `js/game/hud.js` | Missions, outfits, HUD and lives |
| `js/game/update.js` | Game state, collisions, spawns, `update()` |
| `js/game/world.js` | Street life: passers-by, dogs, decoration |
| `js/game/draw.js` | Drawing: background, light, shadows, items, `draw()` |
| `js/game/flow.js` | Game loop, idle rendering, start, game over, pause |
| `js/leaderboard.js` | Supabase leaderboard, offline queue, name prompt |
| `js/save.js` | Cloud save in Supabase under a private code, restore by code |
| `js/ui.js` | Input, settings, mobile menu, resize, start, service worker registration |
| `sw.js` | Service worker: playable offline, fast repeat visits |
| `og-image.jpg`, `icon-*.png` | Preview image for shared links; app icons as a "night" pair (`icon-*.png`, default) and a "day" pair (`icon-light-*.png`), each with a maskable variant for Android |
| `manifest*.webmanifest` | Web app manifest, `manifest-light` with the day icons |
| `fonts/` | Self-hosted fonts (DM Sans, Press Start 2P, SIL OFL) |
| `supabase/schema.sql` | Leaderboard table, permissions and functions |
| `tests/smoke.js` | End-to-end smoke test (desktop, iPhone, offline; Supabase mocked) |
| `AUDIT.md` | Current technical state and open items |

The scripts are classic scripts with no build step. They are loaded with `defer` in a fixed order and share one global scope. New top-level names must therefore be unique, and the order in `index.html` must be kept: top-level code may only use names from files loaded earlier (inside functions anything goes). A new zone means: a file in `js/zones/`, a script tag before `scenery.js`, an entry in `ZN`. The engine's short names (`x`, `t`, `W`, `H`, `G` …) are explained at the top of `js/core.js`.

## Run locally

The page needs a simple web server, because `file://` blocks the leaderboard:

```bash
python3 -m http.server 8000   # or: npx serve .
# → http://localhost:8000
```

## Checks

```bash
npm install --no-save playwright prettier@3
npx playwright install chromium
npx prettier --check "js/**/*.js" sw.js "css/*.css" index.html   # formatting
node tests/smoke.js        # play through the game: desktop, iPhone, offline
```

Both checks run automatically as a GitHub Action (`.github/workflows/checks.yml`) on every pull request and push to `main`.

## Versioning

Rudi Runs follows [Semantic Versioning](https://semver.org/). The version lives in `js/core.js` (`VERSION`) and is shown at the bottom of the menu. This also shows whether a device is still running an older cached version.

To release:

1. Raise `VERSION` in `js/core.js`: patch for bug fixes, minor for new content and features, major for fundamental rework.
2. Add a section `## [x.y.z] – YYYY-MM-DD` at the top of `CHANGELOG.md`.
3. Merge. The `release.yml` workflow then creates the GitHub release `vx.y.z` with the changelog section as its notes.

The automated checks fail if `VERSION` and the top changelog entry don't match.

## Privacy

No cookies, no tracking, no third-party requests except Supabase. Settings stay in the browser. For the leaderboard, player name, score, zone and a random, non-public player ID go to Supabase (EU), along with the cloud save (treats, records, outfit, missions with their best values, name), which can only be retrieved with the save code, and the start time of each round (for the leaderboard check). As on any website, the host (GitHub Pages) and Supabase see the IP address. The notice for players is in the game under "Datenschutz" (privacy), where "Meine Daten löschen" deletes everything stored for the player (`rudi_forget`).

## License

Code: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `fonts/OFL.txt`).
