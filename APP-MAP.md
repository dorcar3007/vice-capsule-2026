# VICE CAPSULE — APP MAP

Durable index for coding agents. Code is source of truth. If this map and the code disagree, update the map.

Short always-on map: `.cursor/rules/app-map.mdc`. Ops/deploy: `README-ASSETS.md`. Agent entry: `AGENTS.md`.

Indexed: 2026-12-23. Site root = this folder. Server = `../vice-capsule-server`.

---

## 1. Purpose and date freeze

Hebrew RTL GTA-Vice-themed time capsule for a platoon. Guests enter a passcode from a physical sign, pick one person (or one custom name), attach photo/video and/or a message, upload to Google Drive via Apps Script. One send writes one folder.

- Event night: **Dec 24, 2026**. Reopen story: **Dec 2041**. HUD: `HUD_LABEL` `Vice Capsule · 24.12.26` (`roster.js:9`).
- Live site: `https://dorcar3007.github.io/vice-capsule-2026/` (`index.html:15`).
- Schedule (`README-ASSETS.md:43-47`): Dec 22 build; **Dec 23** deploy + device tests + **freeze in the evening**; **Dec 24** no code changes except `ALLOW_UPLOADS`.
- After the night: set `ALLOW_UPLOADS = false`, deploy New version, confirm gate locked (`README-ASSETS.md:74`).

---

## 2. Repo split and deploy surfaces

| Surface | Path / URL | Owns |
|---|---|---|
| Site (GitHub Pages root) | `c:\Users\mrdor\OneDrive\שולחן העבודה\main` | `index.html`, `app.js`, `roster.js`, `style.css`, `README-ASSETS.md`, `assets/**` |
| Server (outside site) | `c:\Users\mrdor\OneDrive\שולחן העבודה\vice-capsule-server` | `Code.gs`, `test_code_gs.js`, `make_assets.py` |
| Drive vault | `FOLDER_ID` in `Code.gs:11` | Uploaded media + notes. Must not be public (`README-ASSETS.md:78`). |

Data flow: browser → `CAPSULE_CONFIG.SCRIPT_URL` (`roster.js:2`) → Apps Script `doGet`/`doPost` → Drive folder.

Not in this site repo: framework, npm app, `package.json`, copy of `Code.gs`. README forbids copying `Code.gs` into Pages (`README-ASSETS.md:25`). Workspace listing at index time: no `.git` directory in `main` (deploy clone status **UNVERIFIED**).

Deploy rules:

- Pages files at branch root. Filename must be lowercase `style.css` (`README-ASSETS.md:39`).
- Apps Script: Manage deployments → Edit → **New version**. Never **New deployment** (new `/exec` URL breaks the site) (`Code.gs:8-9`, `README-ASSETS.md:32`).
- Pages caches `index.html` ~10 minutes; bump `?v=`. Current cache-bust: `?v=18` on `style.css` (`index.html:27`), `roster.js` (`index.html:293`), `app.js` (`index.html:294`).

`SCRIPT_URL` (only full paste in this map):

`https://script.google.com/macros/s/AKfycbzfczFJ5LY4ipWoE8lUXCtL7RRSr9kHYNwAjKT_iolJdZG5ECho0ypnud2LmJyG1ZVFtg/exec`

---

## 3. File inventory with ownership

### Site (`main/`)

| File | Lines | Owns |
|---|---|---|
| `index.html` | 296 | Markup, CSP, OG tags, every DOM id, load order, `?v=` |
| `roster.js` | 97 | `window.CAPSULE_CONFIG` (incl. `MAX_TAGS` 1, `MAX_FILES` 6, `MAX_VIDEOS` 2, `MAX_BATCH_BYTES` 48MB), `PLATOON_ROSTER`, `MESSAGE_PROMPTS`, `LOADING_PHRASES` |
| `app.js` | 4238 | All client behavior: gate, 4-step form, single-select, camera overlay, multi-file strip, IndexedDB draft v2, batch resume, overlays, audio, stage |
| `style.css` | 1146 | Fonts, tokens, layout, screens, steps, overlays, camera, motion |
| `README-ASSETS.md` | 112 | Asset swap, Apps Script deploy, Pages, freeze, device checklist |
| `assets/**` | brand, fonts, grain, unused bg SVGs, 15 WebP busts + 15 face crops | Static media; see §15 |

### Server (`vice-capsule-server/`)

| File | Lines | Owns |
|---|---|---|
| `Code.gs` | 885 | Auth, lock, per-person folders, batch writes, status, throttles, limits |
| `test_code_gs.js` | 711 | Node harness with mocked Google services, folder-level Drive mocks |
| `make_assets.py` | 236 | Placeholder SVG/raster writer into `../main/assets/`. Do not run unless asked. |

---

## 4. Load order and global contract

`index.html` loads CSS in `<head>` (`index.html:27`), then **`roster.js?v=18` then `app.js?v=18`** at end of body (`index.html:293-294`). `app.js` is an IIFE (`app.js:1`) and reads:

| Global | Set in | Read in `app.js` |
|---|---|---|
| `window.CAPSULE_CONFIG` | `roster.js:1` | `CFG` `app.js:4` |
| `window.PLATOON_ROSTER` | `roster.js:49` | `ROSTER` `app.js:5` |
| `window.MESSAGE_PROMPTS` | `roster.js:69` | `PROMPTS` `app.js:6` |
| `window.LOADING_PHRASES` | `roster.js:78` | `PHRASES` `app.js:7` (fallback `'נועל בכספת...'`) |

No modules, no bundler. Boot runs at IIFE end (`app.js:2181-2200`).

---

## 5. HTML screens and DOM map

Default body: `class="screen-gate"` (`index.html:29`). `[hidden]` is `display:none !important` (`style.css:95`).

### Scene / chrome (always in DOM)

| id | Line | Role | Hidden default? | Shown/hidden by |
|---|---|---|---|---|
| `sceneBg` | 49 | Backdrop `<img>` | hidden when `BG_*` empty | `Stage.pickBackdrop` |
| `stage` | 51 | 2 `.actor` slots, one lane (app backdrop + name-tap solo) | no | `Stage` rAF; idle (no rAF) while the gate shows; members with `photo:''` never enter |
| `gateArt` | 54 | Gate art box (750×1000 local, placed by `fitGateArt`), `#gateHeroA` / `#gateHeroB` | **hidden** | `startGateArt` / `stopGateArt` (`gateArt` ArtLoop) |
| `scene-scrim` | 59 | Readability scrim | no | lighter on `screen-gate`, full on `screen-app` |
| `sceneFlash` | 61 | White flash | no | `flashScene` adds `.is-flashing` |
| `hudLabel` | 68 | HUD text | hidden on gate | boot copies `CFG.HUD_LABEL` |
| `wantedStars` | 69 | 0–5 stars | no | `renderStars` |
| `muteBtn` | 70 | Mute toggle | no | `renderMute` `app.js:333` |

No id: `.sprite` SVG, `.scene`, `.scene-grade`, 2×`.actor` (bottom fade 28%; `img` carries the side fade), `.scene-haze`, `.scene-grain`, `.scene-vignette`, `header.hud`, `main.shell`.

### Gate

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `gateScreen` | 80 | Passcode panel | **visible** | `setScreen` `app.js:742`; `enterApp` `app.js:756` adds `.slide-out` |
| `gateTitle` | 81 | Wordmark `aria-labelledby` | no | static; text `Vice` / `Capsule` |
| `gateForm` | 87 | Submit gate | no | listener |
| `gateInput` | 83 | Code field, maxlength 40, `autocapitalize=characters`, shown uppercase | no | `busted` clears; value is not rewritten on input |
| `gateMsg` | 91 | Gate status | **hidden** | `showMsg`/`hideMsg` |
| `gateBtn` | 92 | Submit | no | disabled while `gateBusy` |
| `gateBtnLabel` | 94 | Button text | no | `'בודק...'` during verify |

### App form (4 steps)

Steps: `who` → `media` → `say` → `review`. Only the current `.step` is shown. Boot uses `applyStep` (`app.js:1376`); later moves use `goStep` (`app.js:1389`).

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `appScreen` | 100 | Main mission panel | **hidden** | `setScreen` |
| `appTitle` | 102 | Hebrew title | `sr-only` | static; `aria-labelledby` |
| `stepCount` | 105 | `שלב N מתוך 4` | no | `renderStepper` `app.js:1461` |
| `stepper` | 109 | Step header | no | `renderStepper` |
| `stepSegs` | 110 | Four fill segments | no | `renderStepper`; tappable buttons only if `canReach` |
| `senderLine` | 105 | `שולח: X · החלף`; `שולח: —` with `.is-empty` when no name | `hidden` on step `who` (so picking a card never resizes the panel); steps 2–4 keep the fixed 44px slot (name ellipsis); החלף only off step `who` | `renderStepper`; החלף → `goStep('who')` |
| `stepLive` | 113 | `aria-live` step announcer | visually hidden | `goStep` |
| `formMsg` | 114 | Form/media/loading status | **hidden** | `showMsg`, `startPhrases`; `goStep` hides unless `sending` |
| `capsuleForm` | 116 | Upload form | no | `lockForm` sets `aria-busy` |
| `objWho` / `objMedia` / `objSay` / `stepReview` | 118, 133, 170, 184 | Step sections | 2–4 **hidden inert** | `goStep` / `applyStep` |
| `rosterChips` | 121 | Name cards | no | `renderChips` `app.js:1194` |
| `nameRow` | 122 | Search field host | visible in cards layout | `syncNameRow` `app.js:883` |
| `nameInput` | 124 | Name search, maxlength 40, Enter = next | no | identity handlers; Enter → `onNext` |
| `nameDropdown` | 126 | Alias matches | **hidden** | `renderDropdown` |
| `preview` | 134 | Strip host above the tiles | **hidden** | `renderPreview` |
| `previewCount` | 135 | `תמונה מצורפת` / `N קבצים מצורפים` | no | `renderPreview` |
| `mediaStrip` | 136 | Horizontal thumbs; tap enlarges | no | `renderPreview` |
| `undoBar` | 138 | 4s undo | **hidden** | `removeMediaAt` / `finalizeUndo`; leaving `media` finalizes |
| `undoBtn` | 140 | Restore the removed item | no | `undoRemove` |
| `discardBatchBtn` | 143 | Discard after a saved part | **hidden** | `discardBatch` |
| `mediaTiles` | 145 | צלם / סלפי / סרטון / גלריה; `.is-compact` after media | no | `.is-disabled` while sending |
| `shotBtn` / `selfieBtn` / `videoBtn` | 146-157 | In-app camera buttons | no | `openCamera` |
| `galleryInput` | 159 | Native `image/*,video/*`; `multiple` only after GET `batch:true` | stretched over the gallery tile | `enqueueFiles` |
| `photoInput` / `selfieInput` / `videoInput` | 164-166 | Native `capture` fallbacks, 1×1, `aria-hidden` | visually hidden | `fallbackPicker` → `handleFile` |
| `diceBtn` | 173 | Prompt into placeholder | no | click |
| `messageInput` | 177 | Message, maxlength 4000 | no | input clears `uploadId` |
| `reviewCard` | 187 | Summary rows + ערוך | built when step is `review` | `renderReview` `app.js:1592` |
| `submitBar` | 195 | Sticky thumb bar | **hidden** | `setScreen` shows it on app; on `who` `renderNav` hides it unless the identity is a non-empty custom name; `body.is-typing` hides it |
| `stepHint` | 197 | Blocked-next hint pill | **hidden** | `hint` `app.js:1650` |
| `stepBack` | 198 | חזרה | hidden on `who` | click → `goStep(prevStep())` |
| `stepNext` | 199 | Main next/skip button | hidden on `review`, and on `who` unless a custom name is typed | click → `onNext` |
| `submitBtn` | 202 | Send (`נעל בקפסולה`) | **hidden** until `review` | click `submitUpload` |

No id: `.inline-next` (one under `#nameInput`, one under `#messageInput`). Shown only while `body.is-typing`. Same label as `#stepNext`. The who-step button stays hidden unless the identity is a non-empty custom name.

### Overlays / layers

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `bustedFlash` | 210 | Busted stamp | **hidden** | `busted`; hides on `animationend` |
| `loadingScreen` | 220 | Upload overlay: art stack, bar, percent, sentence | **hidden** | `showLoading` (same frame as the tap) → `presentOverlay` swap; `closeOverlays` |
| `loadingArt` | 222 | 2-image stack `#loadingHeroA` / `#loadingHeroB`; carries `.art-mask` + clip | no | `loadingOrder`: shuffled ready members, sender never first, first id differs from the last two sends; empty until `decode()` |
| `loadingMark` | 226 | Wordmark when nobody is ready | **hidden** | `showLoading` |
| `passedScreen` | 233 | Mission Passed dialog | **hidden** | `onPassed` → `presentOverlay` (swap from loading, then `.is-entering` stagger); `closeOverlays` |
| `passedHeroBox` | 239 | Sender hero frame | **hidden** | shown only if `Stage.isReady(sender)` |
| `passedHero` | 236 | Sender photo | no | never another member's art |
| `passedTitle` | 216 | Mission Passed | no | static |
| `passedSummary` | 242 | Two block spans: `{what} של <bdi>{name}</bdi> {verb} בקפסולה.` / `נתראה בדצמבר 2041.` | no | `onPassed` (`textContent` + `bdi` only) |
| `anotherBtn` | 220 | Keep name, land on `media` | no | `goAnother` `app.js:2104` |
| `passPhoneBtn` | 223 | Clear name+stars, land on `who` | no | `goPassPhone` `app.js:2110` |
| `outcomeScreen` | 231 | Failed / still saving | **hidden** | `showOutcome` `app.js:2036`; `data-mode` `failed`\|`saving` |
| `outcomeTitle` | 233 | Title | no | `showOutcome` (`Still Saving` / `Mission Failed`) |
| `outcomeText` | 234 | Body | no | `showOutcome` |
| `outcomeThumb` | 235 | Media thumb | **hidden** | if current `media` matches attempt |
| `outcomeAction` | 236 | Retry / Check again | no | saving → `checkAgain`; else `submitUpload` |
| `outcomeActionLabel` | 237 | Button label | no | `showOutcome` |
| `outcomeBack` | 239 | Back to form | no | `backToForm`: instant `goStep('review')` under the opaque overlay, then `closeOverlays` |
| `rotateLayer` | 288 | Portrait lock | **hidden** | `checkOrientation`; closes camera tracks |
| `cameraLayer` | 264 | In-app camera dialog | **hidden** | `openCamera` / `closeCamera`; in `OVERLAYS` |
| `cameraPreview` | 267 | `playsinline muted autoplay` preview | no | `startCamStream` |
| `enlargeLayer` | 278 | Full-size media from the in-memory URL | **hidden** | `openEnlarge` / `closeEnlarge` |
| `bootCheck` | 283 | Inert draft-check overlay | **hidden** | boot until `finishBoot` |

### SVG sprite symbol ids (`index.html:31-43`)

`i-camera`, `i-video`, `i-gallery`, `i-lock`, `i-dice`, `i-sound`, `i-mute`, `i-star`, `i-x`, `i-user-plus`, `i-retry`, `i-phone-rotate`, `i-check`. Used via `<use href="#…">` and `svgIcon` (`app.js:124`).

---

## 6. CSS map

File: `style.css` (1146 lines). App vs gate is `hidden` plus `body.screen-gate` / `body.screen-app`. Radius tokens: `--r-sm` `--r-md` `--r-lg` `--r-xl` `--r-pill`. Motion tokens: `--dur-tap` `--dur-state` `--dur-step` `--dur-scene` `--ease-out` `--spring`.

| Section comment | Lines | Styles |
|---|---|---|
| Fonts | 1-57 | `@font-face` Anton, Secular One, Heebo 500/800; files under `assets/fonts/` |
| Tokens | 59-92 | `:root` palette, `--vi`, motion, radius, one panel shadow |
| Base | 94-136 | `[hidden]`, body `var(--bg)`, `:focus-visible`, `.sprite`, `.sr-only`, `.icon*` |
| Scene | 138-203 | `.scene`, `#sceneBg`, plain `.stage` (no transform), full-width `.actor` with bottom fade `var(--fade-px, 28%)` (28%; no longer set per actor) and `img` side fade, `.gate-art` (750×1000 box, `transform-origin: 0 0`, `overflow: hidden`, bottom mask to `--fade-px` + 7%/93% side mask, intersected) and `.gate-hero` (same rules as `.loading-hero`), shared `.art-mask` (bottom + side fade, overlays only), `.scene-scrim`, static grain, vignette |
| HUD | 205-235 | `.hud`, `.hud-label` pill hidden on gate, stars, mute |
| Shell + panels | 237-292 | `.shell` top padding 64px, gate panel lifted `max(40px, 6svh)`, `.panel` hairline + inset top light, `.panel::before` breathing glow (7s), `.gate.is-fading-in`; `body.screen-app .panel` pink neon box-shadow (1px rim .35, 24px .22, 60px .11; static, app only) |
| Gate | 276-331 | `.gate`, smaller `.wordmark`, `.field`, `.field-code` uppercase, `.msg` |
| Buttons + press | 333-352 | `.btn*`, `.btn-neutral`, `.is-pressed` |
| Mission + steps | 354-470 | `.mission-row`, `.stepper` (420ms fill, `.is-pulse` halo), `.step` `align-self: start`, `.reveal-item` stagger, `.step.is-cards .step-sub`, `.review-card`, `.link-btn`, `.sender-line` fixed 44px slot on steps 2–4, `hidden` on step 1 (`.is-empty` .55 opacity, `.sender-name` ellipsis) |
| Chips | 452-580 | rows layout, `.chips.is-cards` cards sized by `--card-h` (84px default, 64px floor) and `--card-k` (0–1: avatar 40→52px, name 12→13px, padding/gap), 4 columns at every width, `.chip::after` ring + check badge fade/scale in, avatar 1.04, `.dropdown`. Step 1 compact header `.panel.is-who` (567-582): stepper row 32px with a 44px transparent `button.step-seg::after` tap area, no stepper margin, title margin 0 0 10px, name field 44px, panel glow `::before` clipped at the panel bottom so `scrollHeight === clientHeight` |
| Media tiles | 625-745 | 2×2 tiles, gallery `.file-input` stretched over the tile, `.file-input-fallback` 1×1, `.tiles.is-compact` 4 columns, `.media-strip` / `.media-thumb`, undo |
| Camera / enlarge / boot | 1002-1018 | `.camera`, `.camera-preview`, `.enlarge`, `.boot-check` |
| Submit | 643-730 | `.submit-bar`, `.is-blocked`, `.submit-btn.is-sending`, 6s button shine (`::after`, ready only), typing mode |
| BUSTED | 683-696 | `.busted` |
| Overlays | 766-885 | `.overlay`, opaque `var(--bg)` backgrounds, centred `.passed` group (`--passed-hero-glow` 0.24 at the top of the section), `.passed.is-entering` stagger (hero 0, title 150ms, summary 450ms, actions 600ms) + `::before` glow, `.passed-hero-box::before` static radial pink glow behind head+shoulders (`z-index: -1` inside an isolated box, fades in 600ms with the hero; hidden with the box when there is no art), `.passed-line`, `.outcome.is-entering` title slam, saving mode |
| Loading | 886-949 | art `min(48svh, 400px)` with mask + `overflow: hidden` on the box; `.loading-hero` opacity 0, `transform-origin: 50% 50%`, no CSS animation (drift + crossfade are Web Animations from `app.js`); 32px → bar, 16px → percent, 10px → 2-line sentence; `.loading-stack.is-leaving` 200ms fade |
| Rotate | 867-874 | `.rotate` |
| Shake | 876-877 | `.micro-shake` |
| Short screens | 879-896 | hide `.step-sub` under 700px; shorter passed art and loading art `min(40svh, 400px)` under 600px; 3 card columns under 360px |
| Desktop | 898-907 | optional panel blur |
| Keyframes | 1016-1058 | flash from 0.35, drop-in, undo-timer, shake, busted, slides, slam, rise, hero-in, fade-in, reveal, breathe, shine, seg-pulse, passed-glow, star-blink, step-in/out (16px) |
| Reduced motion | 1060+ | short animations, static Mission Passed hero glow, no sender-line fade, no glow/shine/reveal/pulse (gate + loading art fades always run at full length; their drift is controlled by `DRIFT_IN_REDUCED_MOTION` in `app.js`) |

Body classes JS toggles: `screen-gate`, `screen-app` (`setScreen`), `is-muted` (`renderMute`), `is-typing` (also freezes the panel), `has-overlay` (`Overlay.show` / `swap` add it once the overlay is opaque; `Overlay.hide` removes it before the fade), `stage-anim` (one frame after boot).

---

## 7. Config knobs in roster.js

### `CAPSULE_CONFIG` (`roster.js:1-45`)

| Key | Value | Meaning | Readers |
|---|---|---|---|
| `SCRIPT_URL` | see §2 | Apps Script `/exec` | `apiUrl` `app.js:797` |
| `BG_PORTRAIT` | `''` | Empty: `pickBackdrop` hides `#sceneBg`; CSS scene is the background | `Stage.pickBackdrop` |
| `BG_LANDSCAPE` | `''` | Same | same |
| `SILHOUETTE` | `assets/brand/silhouette.svg` | Chip avatar when `avatar` empty | `buildAvatar` `app.js:1223` |
| `HUD_LABEL` | `Vice Capsule · 24.12.26` | HUD string | boot `app.js:2182` |
| `MAX_VIDEO_MB` | `22` | Client max for video **and** converted images | `maxBytes` `app.js:1969` |
| `MAX_FILES` | `6` | Client file cap | `maxFiles` |
| `MAX_VIDEOS` | `2` | Client video cap | `maxVideos` |
| `MAX_BATCH_BYTES` | `48MB` | Sum of decoded files in one send | `maxBatchBytes` |
| `MAX_RECORD_MS` | `12000` | In-app video auto-stop | `camShutter` |
| `MAX_IMAGE_DIM` | `1600` | Longest edge after JPEG convert | `toJpeg` |
| `IMAGE_QUALITY` | `0.82` | canvas JPEG quality | `toJpeg` |
| `VERIFY_TIMEOUT_MS` | `12000` | Gate `action=verify` | gate submit |
| `STATUS_TIMEOUT_MS` | `10000` | Each status poll | `pollStatus` |
| `UPLOAD_TIMEOUT_IMAGE_MS` | `45000` | POST for image or text-only | `postUpload` |
| `UPLOAD_TIMEOUT_VIDEO_MS` | `150000` | POST for video | `postUpload` |

### `CAPSULE_CONFIG.GATE_ART` (`roster.js:24-37`) and `LOADING_ART` (`roster.js:40-47`)

Read once by `artConfig` (`app.js:347`), which clamps each value to its safe range (a bad value falls back to the default). Each key has a one-line unit + safe-range comment in `roster.js`.

| Key | Default (roster value) | Meaning | Readers |
|---|---|---|---|
| `GATE_ART.SIZE` | `1` (`0.7` in `roster.js`) | × on the computed scale (anchored at the hair line) | `frameFor` |
| `GATE_ART.LIFT_PX` | `0` | px up (+) / down (−) after framing; not guarded against hiding the face | `frameFor` |
| `GATE_ART.HEADROOM_PCT` | `10` | hair at this % of the free height | `FRAME_ROOM` / `FRAME_TRIES` |
| `GATE_ART.PANEL_OVERLAP_PCT` | `18` | % of hair→upper chest behind the panel | `FRAME_SHOWN` / `FRAME_TRIES` |
| `GATE_ART.MIN_SCALE` / `MAX_SCALE` | `0.6` / `1.05` | automatic scale bounds; above max → centred head+shoulders | `frameFor` |
| `GATE_ART.FADE_MS` / `HOLD_MS` | `800` / `4200` | gate crossfade / hold (same as loading); also the app backdrop's ambient timing | `gateArt` ArtLoop; `Stage` `ambFade` / `ambPeriod` |
| `GATE_ART.DRIFT_X_PCT` / `DRIFT_Y_PCT` / `ZOOM` | `3` / `1.5` / `0.045` | same model as loading: from the start frame, 3% sideways (alternating) / 1.5% down, scale +0.045 per life | `ArtLoop` `drift`; `Stage.spawn` (app backdrop) |
| `GATE_ART.DRIFT_IN_REDUCED_MOTION` / `LOADING_ART.DRIFT_IN_REDUCED_MOTION` | `true` / `true` | drift also runs under reduced motion; `false` keeps the full fades but no drift | `artDrifts` |
| `LOADING_ART.FADE_MS` / `HOLD_MS` | `800` / `4200` | loading crossfade / hold; swap every 5000ms | `loadArt` ArtLoop |
| `LOADING_ART.DRIFT_X_PCT` / `DRIFT_Y_PCT` / `ZOOM` | `3` / `1.5` / `0.045` | loading drift from the centre; scale 1.02 → 1.065 per life (start raised only if the drift needs it to cover) | `ArtLoop` `drift` / `artBaseScale` |

With `SIZE` 1 the gate start frame equals the v10 framing per art (box framed for `ART_HAIR`, each image corrected by `placeGateArt`).

Comment `roster.js:11-12`: 22MB video ≈ 29.3MB Base64, under server 30MB-ish cap (`MAX_FILE_BYTES` 23MB).

### Roster member shape (`roster.js:50-74`)

`{ id, name, aliases, photo, avatar[, face][, hair] }` — no `accent`. `hair` (integer %, every member with a photo) = first row with alpha > 24 when the photo is drawn at 75×100; it seeds `hairMarks` so the gate never scans at a swap (v15 values: esko, imri, kobi 10; the rest 7).

16 ids: `shitrit`, `turgeman`, `david_maor`, `esko`, `farber`, `kobi`, `ari`, `benun`, `gal`, `imri`, `levy`, `lior`, `meydad`, `omer`, `or`, `tsah`. `turgeman` has empty `photo` and `avatar`. Others point at `assets/platoon/<id>.webp` and `<id>-face.webp` and carry a tuned `face` (v13; between-the-eyes point centred across; the crops' eyes sit at 49–66% and every crop ends in opaque shoulders, so vertical lift is limited to what keeps the cut edge outside the circle).

**Rule:** `photo: ''` = chip with silhouette, **never** on loading-screen stage, **no fallback URL** for the member photo. Chip `img` uses `avatar`, and the error handler may swap to `SILHOUETTE`.

### Other globals

- `MESSAGE_PROMPTS` (`roster.js:69-76`): dice fills **placeholder**, not the value (`app.js:1286`).
- `LOADING_PHRASES` (`roster.js:78-84`): rotated every 1800ms in `startPhrases` (`app.js:1793`).

---

## 8. Client state

### In-memory (`app.js:675-706`, plus locals)

| Var | Line | Role |
|---|---|---|
| `pass` | 675 | Uppercased passcode; from `STORE_KEYS.PASS` |
| `selectedMembers` | 1016 | Zero or one roster object. Empty means the name field is a custom name. |
| `media` | 677 | `{ file, kind, type, name, url, origSize }` or `null` |
| `mediaSeq` | 678 | Stale `handleFile` guard |
| `undoStash` / `undoTimer` | 679-680 | 4s undo |
| `uploadId` | 681 | UUID reused on retry; cleared on name/media/message change |
| `sending` | 682 | Single-flight flag |
| `sendToken` | 683 | Ignore stale `runSend` completion |
| `lastAttempt` | 684 | Retry / check-again payload |
| `uploadCount` | 685 | Wanted stars, from COUNT |
| `lastPromptIdx` | 686 | Dice avoid repeat |
| `prevDone` / `booted` | 687-688 | Tick SFX only after boot |
| `STEPS` / `step` | 690 / 697 | `'who'\|'media'\|'say'\|'review'` |
| `navLock` | 698 | Blocks user next/back/segment taps during a transition |
| `sendAnyway` / `pendingResume` | ~1040 | Private-mode / failed-persist second tap; in-flight resume waiting for the gate |
| `returnTo` | 700 | `'review'` after ערוך; cleared on review, back, another, pass-phone |
| `preparing` | 702 | HEIC/photo conversion in flight; blocks leaving `media` |
| `hintActive` / hint timers | 703-705 | Typing-mode hint on `.inline-next` |
| `navKey` | 706 | `renderNav` cache |
| `gateBusy` | 804 | Gate single-flight |
| `phraseTimer` | 1792 | Loading phrases |
| `pressedEl` | 293 | Press visual |
| `Sound` muted | ~144 | From MUTED store |
| `Stage.ready` | ~637 | Members whose photos decoded |
| `Stage.nextDue` / `paused` | ~646 | One-lane spawn timer and upload pause |
| `Stage.idle` / `avoidId` / `arriveCb` | ~649 | Gate on screen (no spawns, loop stops once empty) / member to skip on wake / first-arrival callback |
| `gateLive` / `gateBoxAnim` / `gateHandoffT` | ~1153 | Gate ArtLoop running / box fade-out on leaving / 1500ms hand-off fallback |
| `stageGeo` | ~1218 | Gate geometry (`H`, `vh`, `vw`, panel top, HUD bottom) used by `frameFor` / `fitGateArt` |

`currentName()`: the one selected roster name, or the trimmed custom `#nameInput` when no chip is on. `sortedIds()` is the POST `memberIds` list and holds at most one id.

### localStorage (`STORE_KEYS` `app.js:10-15`)

| Key | Value | Reload restores |
|---|---|---|
| `vice_capsule_pass_2026` | uppercased code | If present, boot **skips gate** (`app.js:2196`) without re-verify |
| `vice_capsule_ids_2026` | JSON id array of at most one id, or `{ "custom": "..." }` | Restored by `restorePeople`. Extra stored ids keep the first valid roster id only. Old `vice_capsule_name_2026` is migrated once, then deleted. |

IndexedDB `vice_capsule_draft_2026` v2, store `draft`, key `current` (`Draft` `app.js:1117`): `memberIds`, `customName`, `message`, `items[]` (`id,name,type,kind,size,blob,lastModified`), `uploadId`, `inFlight`, `parts`, `savedParts`, `partIndex`, `partCount`. v1 `blob`+`meta` migrates to one item. The passcode is never stored there. Cleared only on Mission Passed, Another one, Pass the phone, and discard.
| `vice_capsule_inflight_2026` | `uploadId` | Set when send starts; cleared on Mission Passed, Another one, Pass the phone, and discard. If IndexedDB times out and this flag is set, boot stays inert on `#bootCheck`. |
| `vice_capsule_muted_2026` | `'1'` / `'0'` | `Sound` init `app.js:144` |
| `vice_capsule_count_2026` | number | stars `app.js:685` |

`store` swallows private-mode throws (`app.js:18-22`). Media, message, and `uploadId` are **not** persisted.

### Pass the phone vs Another one vs reload

| Action | Pass | Name | Stars | Media/message |
|---|---|---|---|---|
| **Another one** (`goAnother` `app.js:2104`) | keep | keep the one person | keep | already cleared by `onPassed`; lands on `media` |
| **Pass the phone** (`goPassPhone` `app.js:2110`) | keep | clear the one person + `store.del(NAME)` | reset to 0 | cleared; lands on `who`; placeholder `NAME_PH.cards` |
| **Reload** | restore; app if stored | restore; boot `applyStep('media')` if name saved else `'who'` | restore | lost |

---

## 9. Screen flow

```
Boot app.js:2181
  restore MUTED, COUNT, NAME
  refresh(); applyStep(savedName ? 'media' : 'who')  // no title focus
  if STORE PASS present → setScreen('app')   // NO verify call; armGuard(); stopGateArt → Stage.wake()
  else → setScreen('gate')                   // startGateArt: Stage.hold(), gate ArtLoop plays
  requestAnimationFrame → body.stage-anim
  Stage.init()                               // no rAF while Stage is idle (gate)

Gate art hand-off (setScreen → stopGateArt / startGateArt)
  gate → app: gateArt.stop() (no new arrivals); Stage.wake({ avoid: member on screen, onArrive })
              Stage's first backdrop character fades in; onArrive (or 1500ms fallback) fades the
              #gateArt box out with ART_OUT_FRAMES over GATE_ART.FADE_MS; then gateArt.clear(), box hidden
  app → gate: Stage.hold(); gateArt.prepare()+play(); the gate's first fade-in calls Stage.clear()
              (1500ms fallback); under an opaque overlay (LOCKED / BAD_PASS from an upload) the
              first gate character appears at full opacity (instantFirst)

Step nav
  chip / dropdown / exact alias → pickMember → onNext() immediately
  custom name: #stepNext / who-step .inline-next / name Enter → onNext()
  #stepBack → goStep(prevStep())  // no history.back
  Phone back / iPhone edge swipe → popstate; same as חזרה except on who the next press leaves
  Guard history: armGuard() is the only pushState/replaceState. Root + one {guard:true} entry.

Gate submit app.js:822
  code length < 3 → MSG.CODE_SHORT, shake, no network
  GET action=verify&code=...
  fetch fail / non-object → MSG.NO_NET_GATE (never BUSTED)
  ok+OK → pass=UPPER, store PASS, enterApp(true)
  BAD_PASS → busted()  // BUSTED overlay, MSG.BAD_PASS, clear input
  other code → MSG[code] or MSG.SERVER   // LOCKED, SLOW_DOWN, …

Upload-time auth
  BAD_PASS → clear PASS, gate, MSG.PASS_CHANGED
  LOCKED → gate, MSG.LOCKED, PASS kept
```

`enterApp` (`app.js:756`): if `!animated` or reduced motion, `setScreen('app')` immediately; else slide-out gate, then slide-in app. Leaving the gate also drops the phone stage lift, and `stage-anim` makes that a 600ms glide. Boot with stored pass uses `setScreen` directly (no animation, no glide). Re-entering after BAD_PASS/LOCKED keeps the current step and in-memory media/message.

Mute: click `#muteBtn` → `Sound.setMuted` persists; `body.is-muted` swaps icons. First-touch audio unlock: `pointerdown`/`touchend`/`keydown` → `Sound.unlock`. iOS silent switch muting Web Audio is expected (`README-ASSETS.md:90`).

---

## 10. Identity / roster UI

- Chips: one per `ROSTER` member, tap selects that person (`aria-pressed`) and immediately calls `onNext()`. Tapping the already-selected card advances again and does not deselect. Cards layout when `ROSTER.length > 8` (no `מישהו אחר` card). Rows layout keeps that card.
- `buildAvatar` (`app.js:1223`): `member.avatar` or `CFG.SILHOUETTE`. With an avatar, `frameFace` applies the optional `face: { x, y, zoom }` (crop point in % that lands at 50% across / 42% down the circle; zoom about that point; default `{ 50, 42, 1 }` = no change). Silhouette (turgeman, or a 404) never gets a transform.
- Step 1 fit (`fitCards`): on resize and on entering `who`, cards shrink from 84px toward the 64px floor until the panel fits. On a roster pick the action bar is hidden, so 390×844, 375×667, 360×780 and 320×568 keep 4 columns with no extra scroll (320×568 cards sit at 68px).
- `pickMember`: the only way to select a roster person. Chip, dropdown, and exact alias match all go through it. Selecting replaces any previous person, clears the search field, calls `Stage.takeStage`, then `onNext()` on step `who`. Boot restore, Another one, draft restore, and Pass the phone do not call `onNext()`. A stored or draft `memberIds` list with more than one id keeps the first valid roster id only.
- `findMember` (`app.js:1058`): exact case-insensitive match on `name` or any `alias`.
- Dropdown: substring match. Choosing an item selects that person and advances.
- Custom name: only when no chip is selected. Picking a chip clears a typed custom name. Typing a non-alias while a roster person is selected clears that selection. Custom name still needs Continue or Enter.
- Cards layout (`ROSTER.length > 8`): search always visible, placeholder `חיפוש או שם אחר…`. Rows layout keeps the other-name card and placeholder `כתוב את השם שלך`.
- Name change while not sending clears `uploadId` (`onNameChanged` `app.js:973`).
- `nameInput` maxlength 40 matches server `MAX_NAME_CHARS`.

---

## 11. Media pipeline

Step 2: צלם / סלפי / סרטון open the in-app camera (`openCamera` `app.js:4026`). Permission or `getUserMedia` failure uses hidden `capture` inputs. Gallery stays native. `enqueueFiles` is sequential. Gallery duplicate key is `name+size+lastModified`. Without GET `batch:true`, gallery stays single-file and a second file is rejected with `MSG.BATCH_WAIT`. Codec suffixes are stripped in `normalizeType`.

| Step | Function | Behavior |
|---|---|---|
| Type | `detectType` `app.js:1060` | `file.type`, aliases, else extension via `EXT_MIME` |
| Allow | `ALLOWED` `app.js:1054` | jpeg/png/webp/heic/heif/gif + mp4/quicktime/webm/3gpp/matroska |
| Video | `handleFile` `app.js:2218` | Must be in `ALLOWED`; size `> maxBytes()` reject with ~10s copy; **no transcode**; cap `MAX_VIDEOS` 2 |
| Image | `toJpeg` `app.js:1751` | GIF kept. HEIC/HEIF or non-allowed **must** convert to JPEG. Else convert if JPEG smaller. Max dim `MAX_IMAGE_DIM`, quality `IMAGE_QUALITY` |
| Decode | `decodeImage` `app.js:1073` | `createImageBitmap` + orientation, else `<img>` |
| Size after | `handleFile` `app.js:2218` | Converted/kept image still capped at `maxBytes()` (same 22MB knob); batch sum capped at 48MB |
| Preview | `renderPreview` | Thumb strip; tap opens `#enlargeLayer` |
| Remove | `removeMediaAt` | 4s undo bar; blocked after a saved part unless discard |
| Undo | `undoRemove` | Restores media **and** previous `uploadId` |
| Reject | `rejectMedia` | `formMsg` + punch `#objMedia` |

Reject messages: `MSG.BAD_TYPE`; video too big uses a dedicated Hebrew string (`app.js:1247`), not `MSG.TOO_BIG`. `MSG.TOO_BIG` is used when the **server** returns `TOO_BIG` (`handleOutcome`).

---

## 12. Submit / upload pipeline

### Guards

- `submitUpload` `app.js:1943`: if `sending` return; need name + (media or message); need `pass` else gate. Send lives only on the review step.
- `newUploadId` `app.js:719`: `crypto.randomUUID` or UUID v4 fallback. Created once per attempt; **reused on RETRY** so server idempotency works.
- Double-tap: `submitUpload` + `runSend` both bail if `sending` (`app.js:1907`).
- `lockForm(true)` disables inputs/chips/tiles. `Stage.pause(true)` fades the pair out for the send.
- `Wake.acquire` screen wake lock; re-acquire on visible.
- `beforeunload` if sending (`app.js:1785`).
- Name/media/message edits clear `uploadId` only before any part is saved. After a saved part, person/message/saved files stay frozen until discard.
- Multi-file send without live `batch: true` keeps every local file and writes nothing extra.

### POST payload (`encodeBody` / `postUpload` `app.js:3223` / `3281`)

Always: `passcode`, `uploadId`, `senderName`, `message`, `memberIds`, `customName`.

Batch (`GET batch:true`): also `wantNote` 0|1 and `partCount`. Media parts add `partIndex`. Note-only uses `partCount: 0`, `wantNote: 1`, no file, no `partIndex`. Later parts send an empty `message`.

If media: also `fileName`, `mimeType`, `fileData` (raw Base64, no data-URL prefix). Body built by string concat to avoid giant `JSON.stringify`.

POST URL: `SCRIPT_URL?code=<pass>`. No explicit `Content-Type`. `credentials: 'omit'`, `cache: 'no-store'`, `redirect: 'follow'`. Timeouts from CFG.

Legacy (no `partCount`): one file per send, same as before.

### After POST (`postUpload`)

- Batch part `OK` persists `have`/`c` from the body and does **not** poll. Last part or complete `have` waits for status `SAVED`.
- Legacy `OK` also waits for status `SAVED` before Mission Passed.
- `res.code` other than `PENDING` → `{ type:'code', code }`.
- no response and `!navigator.onLine` → `failed` NETWORK.
- timeout / `PENDING` → `pollStatus`.

### Status poll (`pollStatus` `app.js:3334`) and resume (`resumeSend` / `sendBatch`)

GET `action=status&id=&code=&note=0|1&media=0|1`. Only `SAVED` counts as passed. `PENDING` continues. `UNKNOWN` with `have` resumes at `n`, then the lowest missing `m`. Two empty `UNKNOWN`s without pending → failed UNKNOWN. Two net fails → NETWORK. Exhausted polls: `saving` if saw pending, else failed UNKNOWN.

Retry and Check again both call `resumeSend`. Outcome back / phone back on fail → `goStep('review')`. Wake lock covers the whole batch inside one `runSend`.

Progress: encode 0–30%, upload estimate, verify 96% (`Progress` `app.js:1704`).

### Outcome codes: client ↔ server

| Server `code` | `ok` | Where client handles | UI |
|---|---|---|---|
| `OK` | true | gate verify; POST | enter app; batch continues until status `SAVED` |
| `OK` + `dup:true` | true | complete record; client still waits for `SAVED` | PASSED after status, no second Drive write |
| `BAD_PASS` | false | gate `busted`; send `handleOutcome` | BUSTED vs `MSG.PASS_CHANGED` |
| `LOCKED` | false | gate `MSG[LOCKED]`; send → gate | `MSG.LOCKED` |
| `SLOW_DOWN` | false | gate `MSG[SLOW_DOWN]`; send failed overlay | `MSG.SLOW_DOWN` |
| `TOO_BIG` | false | `handleOutcome`: `closeOverlays(() => goStep('media', { instant: true }))` then `rejectMedia` | `MSG.TOO_BIG` |
| `BAD_TYPE` | false | same | `MSG.BAD_TYPE` |
| `EMPTY` | false | `closeOverlays(() => goStep('say', { instant: true }))` then `showMsg` | `MSG.EMPTY` |
| `FULL` | false | `goStep('media')` then `rejectMedia` | `MSG.FULL` (text still allowed) |
| `BAD_REQUEST` | false | failed overlay | `MSG.BAD_REQUEST` |
| `SERVER` | false | failed overlay | `MSG.SERVER` |
| `PENDING` | false on POST; true on status | POST → poll; status → keep polling | STILL SAVING if polls end pending |
| `SAVED` | true (status only) | `pollStatus` | MISSION PASSED |
| `UNKNOWN` | true (status) | poll counter; `have` resumes | FAILED only if `have` is empty |
| (network / non-JSON) | — | gate `NO_NET_GATE`; send `NO_NET_SEND` | not BUSTED |

Client-only MSG keys: `PASS_CHANGED`, `NO_NET_GATE`, `NO_NET_SEND`, `SAVING`, `CODE_SHORT`, `NEED_NAME`, `NEED_CONTENT` (`app.js:29-46`).

`handleOutcome` default failed text is `MSG.NO_NET_SEND` only for non-code failures (`app.js:1999`). Code failures use `MSG[code]`.

---

## 13. Server map (`Code.gs`)

### Constants (`Code.gs:11-46`)

| Name | Line | Value / rule |
|---|---|---|
| `FOLDER_ID` | 11 | Drive folder for writes |
| `EVENT_PASSCODE` | 12 | **`CHANGE_ME`** in this checkout. Real code lives only in the Apps Script editor. Fail-closed until changed. |
| `ALLOW_UPLOADS` | 13 | `true`. Set `false` to lock the night. |
| `MAX_FILE_BYTES` | 15 | 23 MiB decoded |
| `MAX_DAILY_BYTES` | 16 | 6 GiB per Jerusalem calendar day |
| `MAX_MESSAGE_CHARS` | 17 | 4000 (site textarea matches) |
| `MAX_NAME_CHARS` | 20 | 40 (site name input matches) |
| `MAX_TAGS` | 21 | 1 id per send |
| `MAX_FILES` | 22 | 6 media parts per batch |
| `MAX_VIDEOS` | 23 | 2 videos per batch, from stored `k` |
| `MAX_BATCH_BYTES` | 24 | 48MB sum of stored part sizes |
| `USE_MAKE_COPY` | 25 | `false`; a valid send has one folder, so this never creates a second copy |
| `MAX_BODY_CHARS` | 23 | Base64 ceiling + 64KiB |
| `PENDING_TTL_SEC` | 24 | 1200, refreshed before each Drive write |
| `SAVED_CACHE_SEC` | 25 | 21600 |
| `LOCK_WAIT_MS` | 26 | 20000 |
| `UUID_RE` | 23 | uploadId must be UUID |
| `MIME_EXT` / `EXT_MIME` / `ISO_BMFF_ATOMS` | 25-46 | allowlist + sniff |

`isOpen_()` (`Code.gs:305`): `ALLOW_UPLOADS && passcode !== 'CHANGE_ME' && length >= 6`. Else every gated request returns `LOCKED`.

`passOk_`: trim + case-insensitive compare (`Code.gs:310`).

`setupFolders()` (`Code.gs:296`) creates any missing person folder plus `_other` under the vault root. Run it from the editor before the event. Running it twice still leaves 17 folders.

### `doGet` (`Code.gs:48`)

| `action` | Auth | Result |
|---|---|---|
| `verify` | open + pass + throttle `verify` 300/60s | `{ok:true,code:'OK'}` or `LOCKED`/`BAD_PASS`/`SLOW_DOWN` |
| `status` | open + pass + throttle `status` 900/60s and `status_h` 12000/3600s | `{ok:true,code:'SAVED'\|'PENDING'\|'UNKNOWN', batch:true, maxFiles:6}` plus `have`/`c` on a batch record. Bad UUID → `BAD_REQUEST`. JSON records ignore client note/media flags; SAVED means the note (if wanted) and every `m0..m(c-1)` exist. |
| default (no/other action) | none | `{ok:true, service:'VICE CAPSULE 2026-2041', uploadsOpen, batch:true, maxFiles:6}` |
| throw | — | `SERVER` |

### `doPost` (`Code.gs:77`)

1. `isOpen_` else `LOCKED`.
2. URL `parameter.code` must pass **before** body parse.
3. Throttle `upload` 240/60s.
4. Body length > `MAX_BODY_CHARS` → `TOO_BIG`.
5. JSON parse fail → `BAD_REQUEST`.
6. Body `passcode` must pass.
7. `id8_(uploadId)` else `BAD_REQUEST`.
8. If `fileData`: estimate bytes, `TOO_BIG`; `resolveMime_`; `sniffOk_` else `BAD_TYPE`.
9. No message and no file → `EMPTY`.
10. `resolveFolders_`: non-empty `memberIds` must be exactly one unique allowlist id (length > 1 → `BAD_REQUEST`); else `customName` → `_other`; else v15 `senderName` alias match, unmatched → `_other`. Folder keys are stored sorted.
11. `LockService.tryLock(20000)` else `SLOW_DOWN`.
12. Inside lock: complete record → `dup:true`; pending → `PENDING`; stale `r` with no pending is refunded with `day = max(0, day - r)`; reserve `s × folders still missing media`; set `pending_<id8>`.
13. After the lock, write each missing note/media into each folder. `hasFile_` skips a name that already exists. Pending is refreshed before each write. `USE_MAKE_COPY` may copy later media files from the first written file.
14. Success `{ok:true,code:'OK',files:written}`. Catch refunds remaining `r` and returns `SERVER` (or `SLOW_DOWN` if folder lookup could not lock). Finally remove pending key.
15. Legacy string records (`n` / `nm`) still dup when complete, and an incomplete legacy send finishes on the vault root.
16. Payloads with `partCount` go to `doPostBatch_` (`Code.gs:710`): creating POST stores `wantNote`; later POSTs must match; SHA-256 `h` of the UTF-8 note; POST OK returns `{ok,code:'OK',have,c}`; complete retry returns `dup:true,have,c`; quota reserves this unwritten part only.

Wrong codes use bucket `bad` 60/60s (`badPass_` `Code.gs:190`) so they cannot starve guests.

### Drive naming (`Code.gs:148-164`)

Prefix: `yyyy-MM-dd_HH-mm-ss_<id8>_<server member name or cleaned custom name>` (Asia/Jerusalem), inside `VAULT/<roster id>/` or `VAULT/_other/`. The note body lists server names, never client `senderName`.

- Text-only: `<prefix>_note.txt` with date, sender, message.
- Media: `<prefix>_<cleaned stem>.<ext>` from `MIME_EXT`.
- Batch media: `<prefix>_p<index>_<cleaned stem>.<ext>`.
- Photo/video + text: **two files, same prefix**; note written first.
- Retry after partial write writes only the missing part (`test_code_gs.js:159-168`).

`clean_`: strips path chars, bidi marks, collapses space (`Code.gs:264`).

### Limits vs site

| Limit | Site | Server |
|---|---|---|
| Video/file size | `MAX_VIDEO_MB` 22 | `MAX_FILE_BYTES` 23MB |
| Nightly bytes | none (UI on `FULL`) | `MAX_DAILY_BYTES` 6GB; text-only still allowed |
| Message | textarea 4000 | `MAX_MESSAGE_CHARS` 4000 |
| Name | input 40 | `MAX_NAME_CHARS` 40; empty custom → `'Anonymous'` |
| People per send | `MAX_TAGS` 1 | `MAX_TAGS` 1 |
| Files / videos / batch | 6 / 2 / 48MB | `MAX_FILES` 6 / `MAX_VIDEOS` 2 / `MAX_BATCH_BYTES` 48MB |
| Pass length gate UI | client rejects `< 3` chars | `isOpen_` needs `>= 6` |

Daily counter key: `bytes_yyyyMMdd` in Script Properties. Upload record: `u_<id8>` JSON `{f,p,t,L,s,r,d}` (legacy sends may still be the string `n` / `nm`). Folder ids: `fold_<key>`. Cache: `saved_<id8>`, `pending_<id8>`, `rl_<bucket>_<window>`.

---

## 14. Tests

Run in `vice-capsule-server/`:

```
node test_code_gs.js
```

Harness (`test_code_gs.js:5-52`): reads `Code.gs`, replaces `EVENT_PASSCODE` with a test fixture (not the live code), optionally sets `ALLOW_UPLOADS` false or tiny `MAX_DAILY_BYTES`. Mocks `CacheService`, `PropertiesService`, `LockService`, `DriveApp`, `Utilities`, `MimeType`, `ContentService`.

Proven behaviors (`test_code_gs.js:64-203`): fail-closed `CHANGE_ME` / short code; closed uploads; case-insensitive verify; wrong-code flood isolation; POST URL code required; bad UUID; MIME allowlist + sniff + empty; video+note two files + sanitizing; duplicate POST `dup:true`; status SAVED survives cache clear; cache-first status; partial media failure then retry without duplicating note; PENDING; lock busy `SLOW_DOWN`; TOO_BIG; FULL then text OK; status burst does not block verify.

---

## 15. Assets map

| Path | Referenced from | Exists | Placeholder or real |
|---|---|---|---|
| `assets/bg/vice-bg-portrait.svg` | unused; `BG_PORTRAIT` is `''` | yes | leftover placeholder SVG |
| `assets/bg/vice-bg-landscape.svg` | unused; `BG_LANDSCAPE` is `''` | yes | leftover placeholder SVG |
| `assets/platoon/<id>.webp` | `photo` | yes, 15 files | 750×1000 transparent WebP |
| `assets/platoon/<id>-face.webp` | `avatar` | yes, 15 files | 192×192 face crop |
| `assets/brand/silhouette.svg` | `SILHOUETTE` | yes | chip fallback for `turgeman` |
| `assets/brand/logo.svg` | README: not loaded by page | yes | spare wordmark |
| `assets/brand/og.jpg` | `og:image` `index.html:16` | yes | 1200×630, under 300KB |
| `assets/brand/icon-180.png` | apple-touch + favicon `index.html:21-22` | yes | 180×180 |
| `assets/fonts/*.woff2` (7 files) | `style.css:1-57` + preloads `index.html:24-26` | yes | real subset fonts |
| `assets/fx/grain.svg` | `style.css` `.scene-grain` | yes | static tile |

Font files present: `anton-latin-400-normal.woff2`, `heebo-{hebrew,latin}-{500,800}-normal.woff2`, `secular-one-{hebrew,latin}-400-normal.woff2`.

Do not run `make_assets.py`. It overwrites `og.jpg` and `icon-180.png`. Platoon conversion lives in `../vice-capsule-server/convert_platoon.py`.

---

## 16. Audio / scene / motion

- Web Audio synthesized SFX in `Sound` (`app.js:154`): tap, select, shutter, tick, lock, error, fanfare. Mute persisted. Unlock on first gesture.
- Haptics `HAPTIC` (`app.js:268`); iOS has no vibration → `punch` / `.micro-shake`.
- Stage: one rAF, transform+opacity only (`app.js:599`); the app backdrop and the name-tap solo only. While the gate shows, Stage is `idle` (`hold()`): it spawns nothing and its rAF loop stops once no slot is active (measured: 0 rAF requests over 12s of gate idle). `clear()` fades what is on screen (ambient slots via `replacedAt`, i.e. the `fadeOutOf` curve; solo slots via `FORCE_OUT`); `wake({ avoid, onArrive })` leaves idle, schedules the first character for the next frame (skipping `avoid`, the member the gate was showing) and calls `onArrive` once as it starts to fade in. One lane, two slots, `laneCount()` returns 1. `nextDue` schedules the next person; slots alternate so each new person crossfades over the previous. Ambient (app backdrop), GTA-style: a new character arrives every `ambPeriod()` = `GATE_ART.FADE_MS` 800 + `HOLD_MS` 4200 (same fades under reduced motion). The incoming slot is stacked on top (`zIndex 2`) and fades in with `easeInOut`; on arrival it marks the other ambient slot `replacedAt`, and that slot fades out with `fadeOutOf` (derived from the incoming curve so combined coverage never drops below 1 − `XFADE_DIP` = 0.95; reaches 0 at ~94% of the fade). Ambient slots never fade out on their own. `takeStage` keeps `STAGE_IN` 380 / `FORCE_OUT` 320 and FADE 1200 / HOLD 5000 and its own v10 opacity; stage spawns clear `zIndex`. Actors are never framed (no `applyFrame` / `reframe`; transform is `translate3d(x, dy, 0) scale(z)`); the drift runs linearly over the slot's whole life (`2·FADE + HOLD`): x by `DRIFT_X_PCT` (side alternates via `lane.lastDir`), y down by `DRIFT_Y_PCT`, scale ×(1 + `ZOOM`·k). Stage mode keeps `STAGE_PAN` 4% / `STAGE_ZOOM` 3%. Reduced motion: ambient drift + zoom still run while `GATE_ART.DRIFT_IN_REDUCED_MOTION` is true (`artDrifts`); stage mode has no pan/zoom. `nextMember` may repeat the only ready person; otherwise it skips the person fading out, the person still holding and `avoidId`. `Stage.prime` loads a chosen photo on demand. `Stage.randomReady` picks a loaded member. `Stage.pause(true)` fades characters out, then stops; `pause(false)` schedules the next person. Preload shuffles members with a photo; first 4 load immediately, the rest after 3s. `visibilitychange` stops/starts, and respects pause and idle. `takeStage` flashes, fades the current person, and shows the chosen person alone. `Stage.readyList()` returns a copy of loaded members for the loading and gate loops.
- Gate art (`app.js:1099-1330`): its own `ArtLoop` instance `gateArt` (`GATE_ART`, `gateOrder` = shuffled ready members with a photo, re-shuffled when exhausted, never the one on screen; `waitMs` 300 while nobody is ready) drawing `#gateHeroA` / `#gateHeroB` inside the fixed box `#gateArt`. `fitGateArt` places the box once per layout: `f = frameFor(ART_HAIR)` (hair 0.071), art height `A = f.s·H`, box scale `k = A / 1000 / baseScale` (so the art drawn at the drift's start scale lands exactly on that frame), `tx = (vw − 750k)/2`, `ty = vh + f.y − A/2 − 500k`; `--fade-px` = (box bottom − panel top)/k (≥ 40) so the bottom fade ends at the panel top. `fitStage` refits only when the geometry (`H`, `vh`, `vw`, panel top, HUD bottom) changes: resize, rotation, the gate panel changing height; never per character or per frame. A change while a character is on screen glides 600ms (`GATE_GLIDE_MS`, only with `stage-anim` and full motion); otherwise it snaps. Per art, `placeGateArt` (via ArtLoop `place`) moves that image's own drift start inside the box to its v10 frame: `hairFor` returns the roster `hair` (seeded into `hairMarks` by src at startup); only a photo without `hair` is scanned (75×100 canvas, cached by src). That scan is a synchronous full-size decode inside `show()` after `decode()` and before `drift`/`fade`, so it holds both images' animations (v14 cause of the gate stutter: `getImageData` 13–19ms unthrottled, 78–106ms at 4× CPU, frames of 66–100ms about 100ms after each first-time swap), `own = frameFor(hair)`, returns `{ s: A_own / boxH, y: (own centre − box-frame centre) / boxH }`; `drift` raises the start scale to `max(s, 1 + 2|y|, 1 + 2·reach − grow)` so the art covers the box for the whole drift (incl. the 1.3 overrun). `frameFor(hair)` rule: chin 0.60, shoulders 0.65 and upper chest 0.78 of the art height are fixed fractions; hair at `HEADROOM_PCT` 10% (then 12%) of the free height below the HUD, and the panel covers `PANEL_OVERLAP_PCT` 18% (then 15%) of hair→upper chest; scale kept ≤ `MAX_SCALE` 1.05 (floor `MIN_SCALE` 0.6); then × `SIZE` (anchored at the hair line) and up by `LIFT_PX`. If the rule needs more than 1.05, fallback `centre`: head+shoulders fill 90% of the free height at ≤ 1.05, centred. Returns `{ y, s, mode }`, or null off the gate. `#gateArt` `data-frame` shows the mode. Measured v14 (roster `SIZE` 0.7): every art starts on its v10 frame at 320×568, 360×780 and 390×844; at 430×932 the hair-0.10 arts (esko, imri, kobi) need y −5.1% of the box, so cover raises their start scale to 1.10 (hair 10px higher, headroom 6.6% instead of 8.8%, chin gap 174.5 vs 177px). With `SIZE` 0.7 the panel top sits below the upper chest (overlap −17% to −28%), so the panel does not reach the shoulders; `SIZE` 1 restores the 18% overlap.
- Backdrop: portrait if `innerHeight >= innerWidth`. Empty `BG_*` hides `#sceneBg` and skips the zoom.
- Reduced motion: CSS short-circuits animations; JS skips the stage-mode pan/zoom, the gate box glide and the enterApp slide. Gate and loading art keep their full crossfades; their drift follows `DRIFT_IN_REDUCED_MOTION` (default true).
- `checkOrientation`: coarse pointer + short screen side `< 700` + landscape → `#rotateLayer`. Hidden while typing in input/textarea.
- MISSION PASSED shows only the sender's ready art (primed in the background during the upload; `onPassed` never waits). Loading (`loadArt` = `ArtLoop` with `LOADING_ART`, `app.js:2613`) shows each shuffled ready character (`loadingOrder`); the sender is never first. A swap every `LOADING_ART.FADE_MS` 800 + `HOLD_MS` 4200 = 5000ms (same under reduced motion). Verified identical to v13 (all keyframes, options and seek samples; timing within 13ms). `ArtLoop` (`app.js:425`, shared by loading and the gate): everything is Web Animations (compositor-run, keeps moving when the main thread is busy), tracked per image in a WeakMap so `reset` cancels by reference (a finished forward-filled animation inside a hidden box can drop out of `getAnimations()` while its value still applies). Crossfade: incoming on top (`zIndex 2`) with `ART_IN_FRAMES` (`easeInOut` sampled at 21 stops), outgoing with `ART_OUT_FRAMES` (`fadeOutOf`), same ≥0.95 coverage; opacity fades have no `fill` and the end value is written inline. Drift (`drift`): linear translate + scale over life × `ART_OVERRUN` 1.3 (so a late swap never freezes the art), starts centred and moves one way: side alternates, 3% sideways and 1.5% down per life, scale from `artBaseScale` (1.02, raised only if 1 + 2·drift·1.3 − zoom needs it) to ~1.065 at nominal life, so the art covers the box in every frame. The outgoing art keeps drifting through the fade-out. Options: `order(current)`, `refill`, `waitMs`, `onFirst`, `instantFirst` (read at `prepare`), `place` (gate only). API: `prepare` (new order, images cleared; returns the count), `play`, `stop` (token + timer; running animations stay), `clear` (cancel + drop src), `member`, `baseScale`. The mask and `overflow: hidden` sit on `#loadingArt` / `#gateArt` (not the moving images). Reduced motion: same fades; drift follows `DRIFT_IN_REDUCED_MOTION`.
- `turgeman` has `photo: ''` and never appears on the stage.

---

## 17. Security and CSP

- CSP (`index.html:5`): `default-src 'self'`; `connect-src https://script.google.com https://script.googleusercontent.com`; `img-src 'self' blob: data:`; `media-src 'self' blob:`; fonts/style/script `'self'`; `base-uri 'none'`; `form-action 'none'`.
- `referrer` `no-referrer` (`index.html:6`).
- Fetch `credentials: 'omit'`.
- Passcode stored in **localStorage** (not a cookie). XSS would expose it; CSP is the main mitigator. Do not log or document the real code.
- `EVENT_PASSCODE` is still **`CHANGE_ME`** in `Code.gs`. While that (or length `< 6`) is deployed, every request is `LOCKED`.
- Drive folder must not be “Anyone with the link” (`README-ASSETS.md:78`).
- Server sniffs magic bytes; UUID-only ids; filename sanitizing.
- Do not put `Code.gs` on Pages.

---

## 18. Change checklists

**After UI / JS / CSS change**

1. Bump `?v=` on `style.css`, `roster.js`, and `app.js` in `index.html` (`README-ASSETS.md:36`). Current: `17`.
2. Wait for Pages cache (~10 min) or hard refresh on the live URL.
3. Update this map + `.cursor/rules/app-map.mdc` if ids, functions, limits, or flows moved.

**After `Code.gs` change**

1. `node test_code_gs.js` in `vice-capsule-server/`.
2. Paste into the Apps Script project (not the site).
3. Deploy **New version** on the **existing** deployment.
4. Smoke: verify lowercase OK, wrong code `BAD_PASS`, unknown status `UNKNOWN` (`README-ASSETS.md:34-36`).

**Asset swap**

1. Change **one** path line (`BG_*` or member `photo` or leave silhouette).
2. No fallback probing.
3. Bump `?v=`.

**Dec 24 freeze:** only `ALLOW_UPLOADS` unless the user explicitly overrides.

Device tests: HTTPS Pages URL only; LAN HTTP is not a secure context (`README-ASSETS.md:50`).

---

## 19. Task router

| User intent | Read first | Edit these | Also check | Do not |
|---|---|---|---|---|
| Wrong passcode / BUSTED | §9; `busted` `app.js:1444`; gate submit `app.js:1019` | `MSG.BAD_PASS`; `busted()`; server `passOk_` / `badPass_` | `BAD_PASS` vs network (`NO_NET_GATE`); lowercase accepted | Treat network fail as BUSTED; write Drive on bad pass |
| Gate locked / `ALLOW_UPLOADS` | `isOpen_` `Code.gs:180`; send `handleOutcome` `app.js:2991` | `ALLOW_UPLOADS` in Apps Script editor copy of `Code.gs` | `EVENT_PASSCODE` still `CHANGE_ME` also locks; deploy New version | New deployment; copy `Code.gs` into site |
| Step flow / back button | §5 app form; §9; `goStep` `app.js:2096`; `onNext` `app.js:2357`; `armGuard` `app.js:2064`; popstate `app.js:2788` | step functions; HTML step ids | `navLock`, `returnTo`, `preparing`, `canLeave` | Mirror every step into history; `history.back()` from `#stepBack` |
| Gate character size / position / motion / hand-off | §16 gate art; §9 hand-off; `ArtLoop` `app.js:425`; `placeGateArt` `app.js:1141`; `startGateArt` / `stopGateArt` `app.js:1173-1190`; `fitGateArt` `app.js:1256`; `GATE_ART` `roster.js:24` | `GATE_ART` knobs (`SIZE`, `LIFT_PX`, motion) | loading must stay identical (shared `ArtLoop`; loading passes no `place` / `instantFirst`); cover rule; 0 rAF on gate idle | Re-fit per frame or per character; move the box while a character is on screen; give Stage the gate again |
| Step 1 does not fit / card size / face off-centre | §10; `fitCards` `app.js:1291`; `.panel.is-who` `style.css:567`; member `face` + `frameFace` `app.js:1534` | `CARD_MIN` floor, `.panel.is-who` spacing, or the member's `face` | 320×568 shortfall, `is-typing`, scroll proof at 320/360/390/430 | Adding a scroll; per-frame resizing; regenerating crops |
| Single-select / chip tap advances | §10; `pickMember`; `renderNav`; `CAPSULE_CONFIG.MAX_TAGS` 1; server `MAX_TAGS` | `pickMember`, `keepOneRoster`, who-step Continue visibility | custom name still needs Continue/Enter; boot restore does not auto-advance; payload `memberIds` 0 or 1 | Reintroduce multi-select; 350ms timer; send 2+ ids |
| Add/rename platoon member | `PLATOON_ROSTER` `roster.js:55`; `renderChips` `app.js:1567` | `roster.js` member object | aliases, `photo`, `avatar`, `findMember`, bump `?v=` | Invent photo URLs |
| Add member photos or backgrounds | §7 photo rule; §15; `README-ASSETS.md` | put files under `assets/`; set `photo` / `avatar` or `BG_*` | stage preload skips `''`; bump `?v=` | Fallback URLs; stage members without files |
| Upload fails / retry / duplicate files | §12; `submitUpload` / `resumeSend` / `sendBatch` / `postUpload` / `pollStatus`; server record + `have` | retry keeps `uploadId`; resume `n` then lowest missing `m`; server `hasFile_` | Refresh mid-send resumes; Mission Failed and Still Saving both call `resumeSend`; fail back → review | New UUID on retry; New deployment |
| Camera / multi-file / draft restore | §11; `openCamera`; `handleFile`; `Draft` v2; `probeBatch` | tiles, strip, camera overlay | `batch:true` before multi-select; inflight flag; HEIC JPEG | Ship multi-select against a server without `batch:true` |
| Video too big | `handleFile` `app.js:2218`; `MAX_VIDEO_MB`; server `MAX_FILE_BYTES` | copy in handleFile; knobs in roster/Code.gs | 22 vs 23MB; 4K ~10s guidance in README | Raise site cap above server without Base64 room |
| iPhone HEIC | `toJpeg` `app.js:1751`; `detectType`; `preparing` | conversion path | Drive must receive `.jpg`; cannot leave media while preparing | Skip convert for heic/heif |
| Mute / sound | `Sound` `app.js:157`; `renderMute` `app.js:333`; `STORE_KEYS.MUTED` | mute handler; SFX names | first-touch unlock; iOS silent switch expected | HTML `<audio>` files (none) |
| Hebrew copy change | `MSG` `app.js:29`; HTML labels; `MESSAGE_PROMPTS` / `LOADING_PHRASES` | the string site; keep keys | `index.html` static copy; bump `?v=` | Rename MSG keys without updating handlers |
| Visual / CSS | §6; `style.css` section comments | `style.css`; maybe markup classes | body classes from JS; bump `?v=` on CSS | Change ids without updating `els` in `app.js` |
| Cache still showing old files | `index.html` `?v=`; `README-ASSETS.md:36` | bump `?v=` on all three | Pages 10 min HTML cache | Assume local file:// is production |
| Server limits | §13 limits table; `Code.gs:15-19` | `Code.gs` constants + tests | site `MAX_VIDEO_MB`; `node test_code_gs.js` | Edit only the site cap |
| Freeze night / Dec 24 | §1; §18; `README-ASSETS.md:43-47` | **only** `ALLOW_UPLOADS` unless user overrides | after night set false | Drive-by CSS/JS fixes |

---

## 20. Line-index

### `roster.js`

| Line | Symbol | Purpose |
|---|---|---|
| 1 | `window.CAPSULE_CONFIG` | Runtime knobs + SCRIPT_URL |
| 57 | `window.PLATOON_ROSTER` | 16 members; `turgeman` has empty `photo` and `avatar` |
| 77 | `window.MESSAGE_PROMPTS` | Dice placeholders |
| 86 | `window.LOADING_PHRASES` | Upload status rotation |

### `index.html`

| Line | Node | Purpose |
|---|---|---|
| 5 | CSP meta | connect-src Apps Script |
| 27 | `style.css?v=18` | CSS load |
| 29 | `body.screen-gate` | Initial screen class |
| 32-44 | SVG symbols | Icon sprite |
| 48-63 | `.scene` | Backdrop, one-lane stage, `#gateArt` box (54-57), scrim, flash |
| 69-76 | `.hud` | Label, stars, mute |
| 80-97 | `#gateScreen` | Passcode gate |
| 100-191 | `#appScreen` | Four-step form |
| 195-206 | `#submitBar` | Back + next / send |
| 210 | `#bustedFlash` | Busted |
| 216-230 | `#loadingScreen` | Centred art loop, bar, percent, sentence |
| 233-252 | `#passedScreen` | Success overlay, sender hero |
| 255-265 | `#outcomeScreen` | Fail / still saving |
| 268-271 | `#rotateLayer` | Rotate phone |
| 293-294 | `roster.js` then `app.js` `?v=18` | Script load order |

### `app.js` — every function / major const

| Line | Symbol | Purpose |
|---|---|---|
| 4 | `CFG` | Capsule config |
| 5 | `ROSTER` | Platoon list |
| 6 | `PROMPTS` | Dice copy |
| 7 | `PHRASES` | Loading copy |
| 10 | `STORE_KEYS` | localStorage key names |
| 18 | `store` | Safe localStorage wrapper |
| 19 | `store.get` | Read key; private mode → `null` |
| 20 | `store.set` | Write key; swallows throws |
| 21 | `store.del` | Remove key |
| 24 | `$` | `getElementById` |
| 25 | `SVG_NS` | SVG namespace |
| 26 | `reduceMotion` | Media query |
| 27 | `sleep` | Promise delay |
| 29 | `MSG` | Hebrew user-facing strings |
| 49 | `els` | Cached DOM refs |
| 134 | `restartAnim` | Retrigger CSS animation |
| 141 | `svgIcon` | Build `<svg><use>` |
| 151 | `fmtMB` | Byte size label |
| 157 | `Sound` | Web Audio engine |
| 285 | `HAPTIC` | Vibration patterns |
| 295 | `feedback` | Sound + vibrate |
| 301 | `punch` | micro-shake |
| 302 | `flashScene` | Scene flash class (gate/takeStage only; not on send) |
| 309 | `PRESSABLE` | Press-state selector |
| 319 | `releasePress` | Clear `.is-pressed` |
| 333 | `renderMute` | Mute UI + body class |
| 347 | `artConfig` | Clamp `CAPSULE_CONFIG.GATE_ART` / `LOADING_ART` to safe ranges |
| 361 | `GATE_ART` | Gate framing + motion settings (motion defaults = `LOADING_ART`) |
| 376 | `LOADING_ART` | Loading motion settings |
| 386 | `artDrifts` / `XFADE_DIP` | Drift allowed (full motion, or reduced motion + flag) / max 5% coverage dip |
| 388 | `easeInOut` | Incoming opacity curve |
| 392 | `fadeOutOf` | Outgoing opacity derived from the incoming curve |
| 402 | `ART_OVERRUN` / `ART_BASE_SCALE` / `XFADE_STEPS` / `sampleFade` / `ART_IN_FRAMES` / `ART_OUT_FRAMES` | Shared drift overrun, 1.02 start scale, sampled crossfade curves |
| 414 | `artBaseScale` | Start scale so the drift always covers the box |
| 425 | `ArtLoop` | Two-image crossfade + drift engine (loading + gate): `prepare` / `play` / `stop` / `clear` / `member` / `baseScale` |
| 599 | `Stage` | One-lane loop (app backdrop + solo), drift/zoom, prime, pause, hold/clear/wake |
| ~607 | `STAGE_PAN` / `STAGE_ZOOM` / `ambFade` / `ambPeriod` | Stage-mode motion + ambient timing |
| 807 | `Stage.updateSlot` | Opacity, pan, zoom → transform |
| 680 | `Stage.preload` | Shuffle; first 4 now, rest after 3s |
| 691 | `Stage.prime` | Decode one member photo on demand |
| 731 | `Stage.nextMember` | Next ready member not currently held |
| 761 | `Stage.spawn` | Fill a lane slot |
| 849 | `Stage.frame` | Pair timer, pending retries, slot update |
| 909 | `Stage.takeStage` | Solo front-lane moment |
| 926 | `Stage.pause` | Fade out, then stop; resume with a new pair |
| 949 | `Stage.hold` | Gate shown: no spawns; loop stops once empty |
| 956 | `Stage.clear` | Fade out what is on screen |
| 969 | `Stage.wake` | Leave idle; first arrival next frame, skips `avoid`, calls `onArrive` |
| 675-706 | state | See §8 |
| 1043 | `currentName` | Selected or typed name |
| 1045 | `findMember` | Exact name/alias lookup |
| 1054 | `newUploadId` | UUID v4 |
| 1066 | `renderStars` | Wanted stars HUD |
| 1077 | `setScreen` | gate vs app; arms history guard on app; app→gate fades the gate in |
| 1108 | `gateOrder` | Shuffled ready members with a photo; not the one on screen first |
| 1116 | `hairMarks` (seeded from roster `hair`) / `hairFor` | Hair line per art; canvas scan only without roster `hair` |
| 1146 | `placeGateArt` | Per-art start scale/offset inside the box (v10 frame per art) |
| 1162 | `gateArt` / `HANDOFF_WAIT_MS` | Gate ArtLoop instance (`GATE_ART`, refill, instantFirst under an overlay) / 1500ms hand-off fallback |
| 1178 | `startGateArt` | Stage.hold, gate loop plays; first fade-in clears Stage |
| 1195 | `stopGateArt` | Gate loop stops; Stage wakes; box fades out on Stage's first arrival |
| 1099 | `FRAME_ROOM` / `FRAME_SHOWN` / `FRAME_TRIES` | From `GATE_ART.HEADROOM_PCT` / `PANEL_OVERLAP_PCT` |
| 1227 | `frameFor` | Gate rule / centre fallback frame; then `SIZE` and `LIFT_PX` |
| 1277 | `fitShell` | App shell padding from HUD + bar; then `fitCards` |
| 1296 | `fitCards` / `CARD_MAX` 84 / `CARD_MIN` 64 | Step 1 only: sets `--card-h` / `--card-k` on `#rosterChips` so the panel fits between HUD and bar; resize/step change only, never per frame; skipped while `is-typing` |
| 1258 | `GATE_BOX_W` / `GATE_BOX_H` / `GATE_GLIDE_MS` | 750×1000 box, 600ms layout glide |
| 1261 | `fitGateArt` | Place/size the box from `frameFor(ART_HAIR)`; `--fade-px` to the panel top |
| 1316 | `fitStage` | Measure gate geometry; refit the box only when it changes |
| 1396 | `enterApp` | Animated gate→app; keeps current step |
| 1421 | `showMsg` | Show `.msg` |
| 1426 | `hideMsg` | Hide `.msg` |
| 1429 | `fetchJson` | fetch + timeout + json |
| 1440 | `apiUrl` | SCRIPT_URL + query |
| 1444 | `GET_OPTS` | GET fetch defaults |
| 1447 | `gateBusy` | Gate in-flight |
| 1449 | `busted` | Wrong-code UX |
| 822 | gate `submit` listener | Verify passcode |
| 1515 | `NAME_PH` | Search placeholders by layout |
| 1522 | `resetNamePlaceholder` | Cards or search placeholder |
| 1526 | `syncNameRow` | Always show search in cards layout |
| 1539 | `frameFace` / `FACE_DEFAULT` | Member `face` → `translate` + `scale` (origin at the face point) + `object-position` on the chip `img`; cleared on silhouette fallback |
| 1551 | `buildAvatar` | Chip face crop / silhouette |
| 1572 | `renderChips` | Roster cards; other-name card only in rows layout |
| 1626 | `highlightChips` | Selected chip state |
| 1634 | `onNameChanged` | Clear uploadId, refresh |
| 1639 | `selectMember` | Pick roster member; prime + takeStage only on a real tap |
| 1661 | `renderDropdown` | Search matches |
| 1709 | `EXT_MIME` | Extension → MIME |
| 1715 | `ALLOWED` | Allowed MIME set |
| 1719 | `TYPE_ALIASES` | MIME aliases |
| 1721 | `detectType` | File MIME + image/video kind |
| 1732 | `maxBytes` | Client size cap |
| 1734 | `decodeImage` | Bitmap or img decode |
| 1756 | `toJpeg` | Resize / HEIC→JPEG |
| 1786 | `mediaLabel` | Preview caption |
| 1802 | `buildMediaNode` | Preview img/video element |
| 1824 | `syncMediaChrome` | `.tiles.is-compact` and photo label |
| 1845 | `renderPreview` | Show preview block |
| 2130 | `appendMedia` | Accept media, new object URL |
| 1889 | `finalizeUndo` | Drop undo stash |
| 1899 | `removeMedia` | Soft remove + 4s undo |
| 1915 | `undoRemove` | Restore media |
| 1927 | `clearMediaHard` | Drop media after success |
| 1939 | `rejectMedia` | Form error + punch |
| 1945 | `handleFile` | Ingest photo/video; `preparing` flag |
| 2008 | `stepEl` | Step name → section |
| 2014 | `prevStep` / `nextStep` | Adjacent step names |
| 2026 | `canLeave` | Per-step validation |
| 2033 | `canReach` | Every earlier step can leave |
| 2069 | `armGuard` | Only history push/replace in the app |
| 2088 | `applyStep` | Instant boot swap; no title focus |
| 2101 | `goStep` | Step change: height + crossfade, `{ instant }` option |
| 2220 | `renderStepper` | Segments (keeps fill state across rebuilds, pulse on new step); toggles `.panel.is-who`; sender line hidden on `who`, fixed slot on steps 2–4; `fitCards` when the step changed |
| 2301 | `renderNav` | Next/send labels + blocked state |
| 2357 | `renderSubmit` | Force nav + stepper |
| 2362 | `onNext` | Next / skip / return-to-review |
| 2374 | `renderReview` | Summary card via `textContent` |
| 2432 | `hint` | Error + shake + hint pill / inline label |
| 2467 | `refresh` | `.is-done` + `renderNav` + stepper |
| 2486 | `Progress` | Staged percent fill on `#submitBtn` |
| 2534 | `lockForm` | Disable form + step controls while sending |
| 2550 | `Wake` | Screen Wake Lock |
| 2583 | `startPhrases` | Rotate loading phrases |
| 2596 | `stopPhrases` | Stop phrases |
| 2789 | `readBase64` | FileReader Base64 |
| 2803 | `postUpload` | POST payload + timeout |
| 2850 | `pollStatus` | Confirm SAVED by uploadId |
| 2618 | `loadArt` | Loading ArtLoop instance (`LOADING_ART`, `loadingOrder`) |
| 2626 | `loadingOrder` | Shuffle, sender never first, no repeat first |
| 2931 | `blocked` | `goStep` + hint |
| 2936 | `submitUpload` | Validate + start send |
| 2962 | `checkAgain` | Poll only after Still Saving |
| 2985 | `hideOverlaysNow` | Instant overlay reset |
| 2996 | `handleOutcome` | Map result to UI / step |
| 3033 | `showOutcome` | Failed / still saving overlay |
| 3087 | `onPassed` | Success overlay + stars + two-line summary |
| 3140 | `goAnother` | Keep name, step `media` |
| 3146 | `goPassPhone` | Clear name, restore placeholder, step `who` |
| 3185 | `TYPING_SEL` | Name/message focus |
| 3234 | `coarse` | Coarse pointer MQ |
| 3235 | `checkOrientation` | Rotate overlay |
| 2186 | boot block | Restore store, `applyStep`, setScreen, stage-anim, Stage.init |

Event listeners (not functions): mute click `322`; gate submit `822`; name input/blur/Enter `1027-1044`; remove/undo `1224-1225`; file inputs `1272`; message `1281`; dice `1286`; submit/next/back/inline `1975-1984`; form submit prevent `1986`; outcome buttons `2054-2060`; another/passPhone `2126-2127`; popstate `2129`; typing focus `2151`; orientation `2176-2179`; first-touch unlock `288`; press `295`; data-sfx click `310`; busted anim end `815`; wake visibility `1781`; beforeunload `1785`.

### `Code.gs`

| Line | Symbol | Purpose |
|---|---|---|
| 11 | `FOLDER_ID` | Drive destination |
| 12 | `EVENT_PASSCODE` | Gate secret; currently `CHANGE_ME` |
| 13 | `ALLOW_UPLOADS` | Night open/close |
| 15 | `MAX_FILE_BYTES` | 23MB file cap |
| 16 | `MAX_DAILY_BYTES` | 6GB/day |
| 17 | `MAX_MESSAGE_CHARS` | 4000 |
| 18 | `MAX_NAME_CHARS` | 40 |
| 19 | `MAX_BODY_CHARS` | POST body cap |
| 20 | `PENDING_TTL_SEC` | 600 |
| 21 | `SAVED_CACHE_SEC` | 21600 |
| 23 | `UUID_RE` | uploadId format |
| 25 | `MIME_EXT` | MIME → extension |
| 39 | `EXT_MIME` | extension → MIME |
| 46 | `ISO_BMFF_ATOMS` | mp4/heic/mov sniff |
| 48 | `doGet` | verify / status / ping |
| 77 | `doPost` | upload |
| 180 | `isOpen_` | Fail-closed open check |
| 185 | `passOk_` | Case-insensitive pass |
| 190 | `badPass_` | Wrong-code throttle bucket |
| 196 | `id8_` | UUID → 8 hex chars |
| 203 | `savedParts_` | Cache then properties |
| 211 | `markSaved_` | Record n/m parts |
| 218 | `uploadState_` | SAVED / PENDING / UNKNOWN |
| 229 | `hasKey_` | Own-property check |
| 233 | `resolveMime_` | Allowlisted MIME |
| 244 | `sniffOk_` | Magic-byte check |
| 264 | `clean_` | Drive-safe names |
| 273 | `throttled_` | Cache rate limit |
| 281 | `json_` | JSON ContentService output |

---

## 21. Known gaps / UNVERIFIED

- Live Apps Script editor value of `EVENT_PASSCODE` is **UNVERIFIED**. This checkout of `Code.gs` still has `CHANGE_ME`. Do not assume the deployed script matches the file.
- Whether `SCRIPT_URL` in `roster.js` matches the **current** Apps Script deployment is **UNVERIFIED** (URL is present; live `/exec` not fetched this turn).
- `main/` had **no `.git`** at index time. Pages publish path/branch **UNVERIFIED**.
- Chip `img` error fallback to `SILHOUETTE` (`app.js:904`) vs README “no fallback URLs”: README means do not probe missing member files; empty `avatar` never requests `assets/platoon/...`. Behavior if a face path 404s: chip swaps to silhouette.
- Face crops and flagged busts (`farber` fringe, `kobi` fringe, `lior` left-edge pixels) still need a human look. Conversion report: `../vice-capsule-server/platoon_report.txt`.
- POST has no `Content-Type` header. Apps Script + CORS preflight behavior on real devices is **UNVERIFIED** here (checklist expects it to work on Pages HTTPS).
- Daily byte reservation happens **before** Drive write (`Code.gs:130-133`). Failed writes may still consume budget; retry of same id reserves again. Not covered as a named test. **UNVERIFIED** operational impact.
- `make_assets.py` was **not run**. Current `og.jpg` and `icon-180.png` are the v6 screenshots, not generator output.

---

## 22. How to keep this map fresh

Any future code change that moves a function, renames an id, or changes a limit **MUST** update `APP-MAP.md` and `.cursor/rules/app-map.mdc` in the same turn.

Also update when: roster members/photos change, `?v=` bumps, `ALLOW_UPLOADS` / passcode policy changes, CSP/`SCRIPT_URL` changes, or assets appear under `assets/platoon/` or `.webp` backdrops.

Do not re-index the whole app unless the map is missing, stale, or contradicted by code. Use §19 and §20 first.
