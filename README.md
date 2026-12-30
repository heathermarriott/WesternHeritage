# Prescott Western Heritage Center — Interactive Kiosk

An interactive, multilingual touchscreen web application built for a portrait (`2160 × 3840`, 9:16) **Proto Luma** display at the Prescott Western Heritage Center. Visitors can choose historical Western figures, ask them questions answered via full-screen video, test their knowledge of Prescott history, explore an interactive timeline and rodeo flashcards, and play three Western-themed mini-games.

---

## Features

- **Select Your Character** — Choose from historical figures associated with Prescott and the American West (driven by `avatars.txt`).
- **Ask a Question** — Tap translated question prompts (`questions.txt`) to play full-screen `.webm` video responses, with a collapsible question drawer so the character video remains unobstructed.
- **Prescott Trivia** — Five-question quiz on Prescott landmarks and history with instant grading.
- **First Professional Rodeo** — Tap-to-flip 3D flashcards telling the story of Prescott's July 4, 1888 cowboy tournament ("World's Oldest Rodeo").
- **Prescott Timeline** — Interactive "Prescott Trail" spanning 31 historical milestones (1863–1984) with scroll-reveal animations and expandable cards.
- **Western Mini-Games (`games.html`)**:
  - **Cowboy Roundup (`CowboyRoundup/`)** — Timed arcade game where players tap hopping horses across Slow, Medium, and Fast speed modes.
  - **Pan for Gold (`PanForGoldGame/`)** — Multi-layer HTML5 Canvas gold-panning simulator with procedural dirt washing, gold flakes, nuggets, gems, Web Audio synth sound effects, and persistent high scores.
  - **Rodeo Reflexes (`RodeoReflexes/`)** — Physics-based HTML5 Canvas bull-riding balance game with an 8-second Qualified Ride target, grip-slip warnings, dust particles, Web Audio effects, and persistent best times.
- **5-Language UI** — Instant language switching via the top-right translate button across **English (`en`)**, **German (`de`)**, **Spanish (`es`)**, **French (`fr`)**, and **Italian (`it`)**.
- **Offline-Ready Service Worker (`sw.js`)** — Precaches all pages, scripts, styles, images, and self-hosted fonts, and automatically caches/prunes `.webm` character videos with HTTP `206 Partial Content` byte-range support.

---

## Running Locally

Because the application loads `.txt` and `.json` data files via `fetch()` and uses ES Modules (`type="module"`), it must be served over HTTP rather than opened directly as a `file://` URL.

From the project root, start any static HTTP server — for example, with Python:

```bash
python -m http.server 8000
# or on macOS/Linux:
python3 -m http.server 8000
```

Then open **http://localhost:8000/** in your browser.

> **Note on Screen Resolution:** The app builds a fixed `2160 × 3840` virtual `#stage` and automatically scales and centers it to fit your browser window (`js/page-utils.js`), so you always preview the exact 9:16 kiosk layout on any monitor.

---

## Content Management Guide (No Coding Required)

Most day-to-day content updates — adding characters, swapping videos, adding questions, or editing text — can be done by editing plain text or JSON files.

### 1. Adding or Removing Characters (`avatars.txt`)

`avatars.txt` controls which characters appear on the **Select Your Character** screen. Each non-comment line uses pipe-separated (`|`) columns:

```text
## Format: avatarId | imagePath | displayName
teddy|assets/teddy.png|Theodore Roosevelt
kate|assets/kate.png|Kate Cory
bnk|assets/bnk.png|Big Nose Kate
doc|assets/doc.png|Doc Holliday
laura|assets/laura.png|Laura Bullion
sharlot|assets/sharlot.png|Sharlot Hall
```

To add a new character:
1. Save a portrait image (e.g., `assets/newchar.png`) in `assets/`.
2. Add a new line to `avatars.txt` with a short unique `avatarId`, the image path, and the display name.
3. *(Recommended for offline precaching)* Add `'assets/newchar.png'` to `STATIC_ASSETS` in `sw.js` and increment the version number in `CACHE_NAME`.

### 2. Preparing Character Videos (`videos/`)

All character videos use `.webm` (`VP9` video + `Opus` audio) scaled to `2160 × 3840` portrait resolution and organized into subfolders by `avatarId` (for example, `videos/kate/`).

To convert an `.mp4` source video to the target `.webm` format using `ffmpeg`:

```bash
ffmpeg -i input.mp4 -c:v libvpx-vp9 -b:v 8M -vf "scale=2160:3840" -c:a libopus -b:a 320k -ar 48000 -ac 2 output.webm
```

### 3. Adding or Editing Questions (`questions.txt`)

`questions.txt` maps each character's questions (in all 5 languages) to its `.webm` video file. Columns are pipe-separated (`|`) and defined by the `## Format:` header line:

```text
## Format: avatarId | videoFile | text:en | text:es | text:de | text:fr | text:it
teddy|videos/teddy/BuckyOneill.webm|Who was Bucky O'Neill?|¿Quién era Bucky O'Neill?|Wer war Bucky O'Neill?|Qui était Bucky O'Neill?|Chi era Bucky O'Neill?
```

- **`avatarId`** must match an ID in `avatars.txt`.
- **`videoFile`** is the relative path to the `.webm` file. The **first** video listed for a character is also used as their looping background video when entering the "Ask a Question" screen.
- **`text:<lang>`** columns provide the button label in each language. If a translation column is left blank, the app automatically falls back to English (`text:en`).
- **Automatic Video Cache Sync:** Whenever a visitor opens "Ask a Question", the app notifies `sw.js` (`SYNC_VIDEOS`), which automatically downloads any newly added videos in `questions.txt` and deletes cached `.webm` files that were removed.

### 4. Editing UI Text, Trivia, Timeline & Flashcards (`*.json`)

All other text lives in five root JSON files:
- `en.json` (English)
- `de.json` (German)
- `es.json` (Spanish)
- `fr.json` (French)
- `it.json` (Italian)

Each file contains the same top-level sections:
- `menu` — Slide-out navigation menu labels.
- `avatar` — Heading and confirmation message on the character selection screen.
- `trivia` — The 5 quiz questions, answer choices, submit button, and score template (`{score}`). *(Note: if you change which choice `a`/`b`/`c`/`d` is correct, update `const answers` in `js/renderer.js`.)*
- `game` & `gamesMenu` — Titles, instructions, HUD labels, and "How to Play" modal steps for the games menu and all three games.
- `timeline` — Heading, intro, footer, and the `milestones` array (`{ year, title, body }`) for **Prescott Timeline**.
- `firstRodeo` — Heading, intro, footer, and the `questions` array (`{ marker, question, answer }`) for **First Professional Rodeo**.

When adding or editing text keys, update all 5 `.json` files to keep translations in sync, then bump `CACHE_NAME` in `sw.js`.

---

## Project Structure & Architecture

```text
WesternHeritage/
├── index.html               # Main single-page kiosk shell (#stage, persistent #introVideo, slide-out #menu)
├── games.html               # Games submenu page linking to the three standalone mini-games
├── sw.js                    # Service Worker for offline static precaching & dynamic WebM video caching
├── avatars.txt              # Pipe-delimited character roster
├── questions.txt            # Pipe-delimited character Q&A prompts and WebM video paths
├── en.json / de.json / es.json / fr.json / it.json
│                            # UI, trivia, timeline, flashcard, and game translations
├── assets/
│   ├── *.png                # Character portraits, cowboy hat menu icon, horse sprite, app icons
│   └── fonts/               # Self-hosted WOFF/WOFF2 fonts (Rye & Nunito Sans) for offline use
├── css/
│   ├── style.css            # Global variables (--device-width/height, --scale, palette), @font-face, main app styles
│   └── game-common.css      # Shared layout, HUD, button, plaque, and modal styles for canvas mini-games
├── js/
│   ├── page-utils.js        # Shared non-module utilities (WHApp): stage scaling, back buttons, translation loader
│   ├── lang-switcher.js     # Injects the top-right language dropdown into #stage on every page
│   ├── main.js              # ES Module entry point for index.html (state, routing, SW registration)
│   ├── renderer.js          # ES Module page renderer (Avatar Select, Ask a Question, Trivia, Rodeo, Timeline)
│   ├── ui.js                # ES Module slide-out menu controls & background video source switching
│   └── i18n.js              # ES Module wrapper around WHApp translation helpers for main.js
├── CowboyRoundup/           # Standalone game: index.html, style.css, script.js
├── PanForGoldGame/          # Standalone canvas game: index.html, style.css, script.js
├── RodeoReflexes/           # Standalone canvas game: index.html, style.css, script.js
└── videos/                  # Character .webm videos grouped by avatarId (gitignored on main)
```

### Key Architectural Details

#### Virtual Kiosk Stage & Proportional Scaling
- `css/style.css` defines `--device-width: 2160px`, `--device-height: 3840px`, and `--scale: calc(var(--device-width) / 550px)`.
- Component sizes across the main app use `calc(<px> * var(--scale))` so adjusting `--device-width` and `--device-height` rescales the entire layout proportionally.
- `WHApp.fitStage()` in `js/page-utils.js` reads `--device-width` and `--device-height` from computed CSS custom properties and applies `transform: translate(-50%, -50%) scale(...)` to `#stage` on load and `resize`.

#### Navigation & Persistent State
- Within `index.html`, menu items (`Select Avatar`, `Ask a Question`, `Prescott Trivia`, `First Professional Rodeo`, `Prescott Timeline`) render dynamically into `#content` via `js/renderer.js` without unloading `#introVideo`.
- Selecting **Games** saves the active view to `localStorage` (`lastPage`) and performs a full page navigation to `games.html` (and from there into each game's directory). `[data-action="back"]` links wired by `js/page-utils.js` use `window.history.back()` to return cleanly.
- Selected language (`localStorage.language`) and game high scores (`panning_best_score`, `panning_games_played`, `rodeo_best_time_ms`, `rodeo_ride_count`) persist in `localStorage`.

#### Shared Internationalization (`WHApp` & `js/lang-switcher.js`)
- `js/lang-switcher.js` injects `#langSwitcher` into `#stage` on every page. Picking a language updates `localStorage.language` and dispatches a custom `languagechange-app` event on `window`.
- `WHApp.initPageTranslations()` (in `js/page-utils.js`) fetches `<lang>.json` (falling back to `en.json`), populates all `[data-lang-key]` elements via dot-path lookup, runs optional page-specific callbacks (such as dynamic HUD updates in `CowboyRoundup`), and re-runs automatically on `languagechange-app` and `bfcache` `pageshow` events.

#### Service Worker Caching & Range Requests (`sw.js`)
- **Install & Cache Busting:** On `install`, `sw.js` fetches every entry in `STATIC_ASSETS` with `{ cache: 'reload' }` so bumping `CACHE_NAME` always pulls fresh copies rather than stale browser HTTP cache entries, then runs `syncVideoCache()`.
- **Opportunistic Static Caching:** Same-origin `GET` requests for `.html`, `.css`, `.js`, `.json`, `.txt`, images, and fonts use a cache-first strategy with network fallback.
- **Video Byte-Range Slicing:** Browser `<video>` elements request `.webm` files using `Range: bytes=...` headers, which standard `caches.match(request)` does not slice automatically. `buildRangeResponse()` matches cached full `200 OK` video blobs by URL and returns properly sliced `206 Partial Content` responses (or caches uncached videos in the background on demand).
- **Important for Developers:** Whenever you modify HTML, CSS, JS, or JSON files, **increment `CACHE_NAME`** at the top of `sw.js` (e.g., `western-heritage-cache-v24` → `v25`) so browsers with an existing Service Worker discard the old cache.

---

## Branches: `main` vs. `web-page`

This repository maintains two primary branches tailored to different environments:

| Branch | Purpose | Characters Included | Video Tracking (`.gitignore`) |
| :--- | :--- | :--- | :--- |
| **`main`** | Full local / on-device kiosk build | All 6 (`teddy`, `kate`, `bnk`, `doc`, `laura`, `sharlot`) | Ignores all of `videos/` and `videos_originals/` (full video library resides locally on disk) |
| **`web-page`** | Hosted GitHub Pages web demo | 3 (`teddy`, `kate`, `sharlot`) | Commits web-compressed `.webm` videos for `teddy`, `kate`, and `sharlot` so the online preview works out of the box (ignores `videos_originals/` and unused avatar video folders) |

**Cherry-picking between branches:** Application code (`index.html`, `games.html`, `css/`, `js/`, `*.json`, and the three game folders) is shared identically across both branches. When cherry-picking commits between `main` and `web-page`, keep each branch's `avatars.txt`, `questions.txt`, `.gitignore`, and the avatar image list inside `sw.js` (`STATIC_ASSETS`) matched to the characters active on that branch.
