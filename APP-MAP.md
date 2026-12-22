# VICE CAPSULE — APP MAP

Durable index for coding agents. Code is source of truth. If this map and the code disagree, update the map.

Short always-on map: `.cursor/rules/app-map.mdc`. Ops/deploy: `README-ASSETS.md`. Agent entry: `AGENTS.md`.

Indexed: 2026-12-23. Site root = this folder. Server = `../vice-capsule-server`.

---

## 1. Purpose and date freeze

Hebrew RTL GTA-Vice-themed time capsule for a platoon. Guests enter a passcode from a physical sign, pick a name, attach photo/video and/or a message, upload to Google Drive via Apps Script.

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
- Pages caches `index.html` ~10 minutes; bump `?v=` (`README-ASSETS.md:41`). Current cache-bust: `?v=5` on `style.css` (`index.html:27`), `roster.js` (`index.html:248`), `app.js` (`index.html:249`).

`SCRIPT_URL` (only full paste in this map):

`https://script.google.com/macros/s/AKfycbzfczFJ5LY4ipWoE8lUXCtL7RRSr9kHYNwAjKT_iolJdZG5ECho0ypnud2LmJyG1ZVFtg/exec`

---

## 3. File inventory with ownership

### Site (`main/`)

| File | Lines | Owns |
|---|---|---|
| `index.html` | 251 | Markup, CSP, OG tags, every DOM id, load order, `?v=` |
| `roster.js` | 49 | `window.CAPSULE_CONFIG`, `PLATOON_ROSTER`, `MESSAGE_PROMPTS`, `LOADING_PHRASES` |
| `app.js` | 2073 | All client behavior: gate, 4-step form, roster UI, media, upload, overlays, audio, stage |
| `style.css` | 717 | Fonts, tokens, layout, screens, steps, overlays, motion |
| `README-ASSETS.md` | 81 | Asset swap, Apps Script deploy, Pages, freeze, device checklist |
| `assets/**` | 14 files + empty `platoon/` | Static media; see §15 |

### Server (`vice-capsule-server/`)

| File | Lines | Owns |
|---|---|---|
| `Code.gs` | 283 | Auth, lock, Drive write, status, throttles, limits |
| `test_code_gs.js` | 205 | Node harness with mocked Google services |
| `make_assets.py` | 236 | Placeholder SVG/raster writer into `../main/assets/`. Do not run unless asked. |

---

## 4. Load order and global contract

`index.html` loads CSS in `<head>` (`index.html:27`), then **`roster.js?v=5` then `app.js?v=5`** at end of body (`index.html:248-249`). `app.js` is an IIFE (`app.js:1`) and reads:

| Global | Set in | Read in `app.js` |
|---|---|---|
| `window.CAPSULE_CONFIG` | `roster.js:1` | `CFG` `app.js:4` |
| `window.PLATOON_ROSTER` | `roster.js:24` | `ROSTER` `app.js:5` |
| `window.MESSAGE_PROMPTS` | `roster.js:34` | `PROMPTS` `app.js:6` |
| `window.LOADING_PHRASES` | `roster.js:43` | `PHRASES` `app.js:7` (fallback `'נועל בכספת...'`) |

No modules, no bundler. Boot runs at IIFE end (`app.js:2056-2072`).

---

## 5. HTML screens and DOM map

Default body: `class="screen-gate"` (`index.html:29`). `[hidden]` is `display:none !important` (`style.css:84`).

### Scene / chrome (always in DOM)

| id | Line | Role | Hidden default? | Shown/hidden by |
|---|---|---|---|---|
| `sceneBg` | 49 | Backdrop `<img>` | no | `Stage.pickBackdrop` sets `src` from `BG_*` |
| `stage` | 51 | 4 `.actor` slots | no | `Stage` rAF; members with `photo:''` never enter |
| `tag0`, `tag1` | 57-58 | Name tags (`Platoon`) | no (opacity 0) | `Stage.updateTag` |
| `sceneFlash` | 60 | White flash | no | `flashScene` adds `.is-flashing` |
| `hudLabel` | 69 | HUD text | no | boot copies `CFG.HUD_LABEL` `app.js:2056` |
| `wantedStars` | 70 | 0–5 stars | no | `renderStars` |
| `muteBtn` | 71 | Mute toggle | no | `renderMute` `app.js:315` |

No id: `.sprite` SVG, `.scene`, `.scene-grade`, 4×`.actor`, `.scene-haze`, `.scene-grain`, `.scene-vignette`, `.letterbox-top/bottom`, `header.hud`, `main.shell`.

### Gate

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `gateScreen` | 79 | Passcode panel | **visible** | `setScreen` `app.js:669`; `enterApp` `app.js:683` adds `.slide-out` |
| `gateTitle` | 80 | Wordmark `aria-labelledby` | no | static; text `Vice` / `Capsule` |
| `gateForm` | 86 | Submit gate | no | listener |
| `gateInput` | 88 | Code field, maxlength 40, `autocapitalize=off` | no | `busted` clears |
| `gateMsg` | 90 | Gate status | **hidden** | `showMsg`/`hideMsg` |
| `gateBtn` | 91 | Submit | no | disabled while `gateBusy` |
| `gateBtnLabel` | 93 | Button text | no | `'בודק...'` during verify |

### App form (4 steps)

Steps: `who` → `media` → `say` → `review`. Only the current `.step` is shown. Boot uses `applyStep` (`app.js:1254`); later moves use `goStep` (`app.js:1267`).

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `appScreen` | 99 | Main mission panel | **hidden** | `setScreen` |
| `appTitle` | 102 | Hebrew title | no | static |
| `stepper` | 105 | Step header | no | `renderStepper` `app.js:1339` |
| `stepCount` | 107 | `שלב N מתוך 4` | no | `renderStepper` |
| `stepSegs` | 109 | Four fill segments | no | `renderStepper`; tappable buttons only if `canReach` |
| `senderLine` | 110 | `שולח: X · החלף` | **hidden** until a name exists | `renderStepper`; החלף → `goStep('who')` |
| `stepLive` | 112 | `aria-live` step announcer | visually hidden | `goStep` |
| `formMsg` | 113 | Form/media/loading status | **hidden** | `showMsg`, `startPhrases`; `goStep` hides unless `sending` |
| `capsuleForm` | 115 | Upload form | no | `lockForm` sets `aria-busy` |
| `objWho` / `objMedia` / `objSay` / `stepReview` | 117, 132, 169, 183 | Step sections | 2–4 **hidden inert** | `goStep` / `applyStep` |
| `rosterChips` | 120 | Chip row | no | `renderChips` `app.js:814` |
| `nameInput` | 123 | Name search, maxlength 40, Enter = next | no | identity handlers; Enter → `onNext` |
| `nameDropdown` | 125 | Alias matches | **hidden** | `renderDropdown` |
| `mediaTiles` | 137 | Three tiles | no | `.is-disabled` while sending |
| `photoInput` | 138 | `image/*` + `capture=environment` | visually hidden `.file-input` | `handleFile` |
| `videoInput` | 143 | `video/*` + capture | visually hidden | `handleFile` |
| `galleryInput` | 148 | `image/*,video/*` | visually hidden | `handleFile` |
| `preview` | 154 | Media preview | **hidden** | `renderPreview` / `setMedia` |
| `previewMedia` | 155 | img/video host | no | `buildMediaNode` |
| `previewText` | 157 | Size label | no | `mediaLabel` |
| `removeMediaBtn` | 158 | Remove media | no | `removeMedia` |
| `undoBar` | 163 | 4s undo | **hidden** | `removeMedia` / `finalizeUndo`; leaving `media` finalizes |
| `undoBtn` | 165 | Restore media | no | `undoRemove` |
| `diceBtn` | 172 | Prompt into placeholder | no | click |
| `messageInput` | 176 | Message, maxlength 4000 | no | input clears `uploadId` |
| `reviewCard` | 186 | Summary rows + ערוך | built when step is `review` | `renderReview` `app.js:1470` |
| `submitBar` | 194 | Sticky thumb bar | **hidden** | `setScreen` shows it on app; `body.is-typing` hides it |
| `stepHint` | 196 | Blocked-next hint pill | **hidden** | `hint` `app.js:1527` |
| `stepBack` | 197 | חזרה | hidden on `who` | click → `goStep(prevStep())` |
| `stepNext` | 198 | Main next/skip button | hidden on `review` | click → `onNext` `app.js:1458` |
| `submitBtn` | 201 | Send (`נעל בקפסולה`) | **hidden** until `review` | click `submitUpload` |

No id: `.inline-next` (one under `#nameInput`, one under `#messageInput`). Shown only while `body.is-typing`. Same label as `#stepNext`.

### Overlays / layers

| id | Line | Role | Hidden default? | Show/hide |
|---|---|---|---|---|
| `bustedFlash` | 209 | Busted stamp | **hidden** | `busted`; hides on `animationend` |
| `passedScreen` | 212 | Mission Passed dialog | **hidden** | `onPassed` `app.js:1938`; `hideOverlays` `app.js:1867` |
| `passedHero` | 213 | Member photo on pass | **hidden** | shown only if `Stage.isReady(member)` |
| `passedTitle` | 215 | Mission Passed | no | static |
| `passedSummary` | 217 | Hebrew summary | no | `onPassed` |
| `anotherBtn` | 219 | Keep name, land on `media` | no | `goAnother` `app.js:1979` |
| `passPhoneBtn` | 222 | Clear name+stars, land on `who` | no | `goPassPhone` `app.js:1985` |
| `outcomeScreen` | 230 | Failed / still saving | **hidden** | `showOutcome` `app.js:1911`; `data-mode` `failed`\|`saving` |
| `outcomeTitle` | 232 | Title | no | `showOutcome` (`Still Saving` / `Mission Failed`) |
| `outcomeText` | 233 | Body | no | `showOutcome` |
| `outcomeThumb` | 234 | Media thumb | **hidden** | if current `media` matches attempt |
| `outcomeAction` | 235 | Retry / Check again | no | saving → `checkAgain`; else `submitUpload` |
| `outcomeActionLabel` | 236 | Button label | no | `showOutcome` |
| `outcomeBack` | 238 | Back to form | no | `hideOverlays` then `goStep('review')` |
| `rotateLayer` | 243 | Portrait lock | **hidden** | `checkOrientation` |

### SVG sprite symbol ids (`index.html:31-43`)

`i-camera`, `i-video`, `i-gallery`, `i-lock`, `i-dice`, `i-sound`, `i-mute`, `i-star`, `i-x`, `i-user-plus`, `i-retry`, `i-phone-rotate`, `i-check`. Used via `<use href="#…">` and `svgIcon` (`app.js:112`).

---

## 6. CSS map

File: `style.css` (717 lines). No `body.screen-app` rules; app vs gate is mainly `hidden` + `body.screen-gate .shell` centering. Radius tokens: `--r-sm` `--r-md` `--r-lg` `--r-xl` `--r-pill`.

| Section comment | Lines | Styles |
|---|---|---|
| Fonts | 1-58 | `@font-face` Anton, Secular One, Heebo 500/800; files under `assets/fonts/` |
| Tokens | 59-81 | `:root` colors, fonts, safe-area, radius tokens |
| Base | 83-125 | `[hidden]`, body, `:focus-visible`, `.sprite`, `.sr-only`, `.icon*` |
| Scene | 127-198 | `.scene`, `#sceneBg`, `.stage`, `.actor[data-side]`, `.actor-tag`, grain, vignette, `.letterbox`, `body.cinema .letterbox` |
| HUD | 200-229 | `.hud`, `.hud-label` pill, `.hud-stars .icon.on`, `body.is-muted` swaps sound/mute icons |
| Shell + panels | 231-261 | `.shell`, `body.screen-gate .shell`, `body.has-overlay` hides shell/submit-bar/hud, rounded `.panel`, `.panel.slide-*`, `.is-shaking` |
| Gate | 263-313 | `.gate`, `.wordmark` (no uppercase), `.field`, `.field-code`, `.msg` inset stripe, `.msg.is-info` |
| Buttons + press | 315-333 | `.btn*`, `.is-pressed` |
| Mission + steps | 335-414 | `.stepper`, `.steps` grid, `.step-*` slides, `.review-card`, `.link-btn`, `.inline-next` |
| Chips | 416-469 | `.chips`, `.chip.is-selected`, `.dropdown` |
| Media tiles | 471-517 | `.tiles`, `.file-input`, `.preview`, `.undo` |
| Submit | 519-556 | `.submit-bar`, `.is-blocked`, `.submit-btn.is-sending`, `body.is-typing` hides bar and shows `.inline-next` |
| BUSTED | 558-570 | `.busted` |
| Overlays | 572-638 | `.overlay`, `.passed*`, `.outcome`, `.outcome[data-mode="saving"]` |
| Rotate | 640-647 | `.rotate` |
| Shake | 649-650 | `.micro-shake` |
| Desktop | 652-661 | `@media (min-width: 900px)` larger actors |
| Keyframes | 663-706 | flash, grain, sweep, drop-in, undo-timer, shake, busted, slides, slam, rise, hero-in, star-blink, step-in/out |
| Reduced motion | 708-717 | `@media (prefers-reduced-motion: reduce)` |

Body classes JS toggles: `screen-gate`, `screen-app` (`setScreen`), `is-muted` (`renderMute`), `is-typing` (`app.js:1589`), `has-overlay` + `cinema` (`onPassed` / `showOutcome` / `hideOverlays`).

---

## 7. Config knobs in roster.js

### `CAPSULE_CONFIG` (`roster.js:1-20`)

| Key | Value | Meaning | Readers |
|---|---|---|---|
| `SCRIPT_URL` | see §2 | Apps Script `/exec` | `apiUrl` `app.js:693` |
| `BG_PORTRAIT` | `assets/bg/vice-bg-portrait.svg` | Phone backdrop. README: switch to `.webp` when real | `Stage.pickBackdrop` |
| `BG_LANDSCAPE` | `assets/bg/vice-bg-landscape.svg` | Desktop/landscape backdrop | same |
| `SILHOUETTE` | `assets/brand/silhouette.svg` | Chip avatar when `photo` empty | `buildAvatar` `app.js:775` |
| `HUD_LABEL` | `Vice Capsule · 24.12.26` | HUD string | boot `app.js:2056` |
| `MAX_VIDEO_MB` | `22` | Client max for video **and** converted images | `maxBytes` `app.js:916` |
| `MAX_IMAGE_DIM` | `1600` | Longest edge after JPEG convert | `toJpeg` |
| `IMAGE_QUALITY` | `0.82` | canvas JPEG quality | `toJpeg` |
| `VERIFY_TIMEOUT_MS` | `12000` | Gate `action=verify` | gate submit |
| `STATUS_TIMEOUT_MS` | `10000` | Each status poll | `pollStatus` |
| `UPLOAD_TIMEOUT_IMAGE_MS` | `45000` | POST for image or text-only | `postUpload` |
| `UPLOAD_TIMEOUT_VIDEO_MS` | `150000` | POST for video | `postUpload` |

Comment `roster.js:11-12`: 22MB video ≈ 29.3MB Base64, under server 30MB-ish cap (`MAX_FILE_BYTES` 23MB).

### Roster member shape (`roster.js:23-31`)

`{ id, name, aliases, photo, accent }`

Current ids: `shitrit`, `turgeman`, `david_maor`, `esko`, `farber`, `kobi`. All `photo: ''`.

**Rule:** `photo: ''` = chip with silhouette, **never** on loading-screen stage, **no fallback URL** for the member photo (`README-ASSETS.md:18`, `roster.js:3-4,23`, `Stage.preload` skips empty `photo` `app.js:377`). Chip `img` error handler may still swap to `SILHOUETTE` (`app.js:776-778`) — that is the shared silhouette, not a per-member fallback file.

### Other globals

- `MESSAGE_PROMPTS` (`roster.js:34-41`): dice fills **placeholder**, not the value (`app.js:1116-1122`).
- `LOADING_PHRASES` (`roster.js:43-49`): rotated every 1800ms in `startPhrases` (`app.js:1272`).

---

## 8. Client state

### In-memory (`app.js:591-604`, plus locals)

| Var | Line | Role |
|---|---|---|
| `pass` | 602 | Uppercased passcode; from `STORE_KEYS.PASS` |
| `selectedMember` | 603 | Roster object or `null` (custom name) |
| `media` | 604 | `{ file, kind, type, name, url, origSize }` or `null` |
| `mediaSeq` | 605 | Stale `handleFile` guard |
| `undoStash` / `undoTimer` | 606-607 | 4s undo |
| `uploadId` | 608 | UUID reused on retry; cleared on name/media/message change |
| `sending` | 609 | Single-flight flag |
| `sendToken` | 610 | Ignore stale `runSend` completion |
| `lastAttempt` | 611 | Retry / check-again payload |
| `uploadCount` | 612 | Wanted stars, from COUNT |
| `lastPromptIdx` | 613 | Dice avoid repeat |
| `prevDone` / `booted` | 614-615 | Tick SFX only after boot |
| `STEPS` / `step` | 617 / 624 | `'who'\|'media'\|'say'\|'review'` |
| `navLock` | 625 | Blocks user next/back/segment taps during a transition |
| `autoAdvanceT` | 626 | 350ms chip/dropdown auto-advance |
| `returnTo` | 627 | `'review'` after ערוך; cleared on review, back, another, pass-phone |
| `preparing` | 629 | HEIC/photo conversion in flight; blocks leaving `media` |
| `hintActive` / hint timers | 630-632 | Typing-mode hint on `.inline-next` |
| `navKey` | 633 | `renderNav` cache |
| `gateBusy` | 731 | Gate single-flight |
| `phraseTimer` | 1669 | Loading phrases |
| `pressedEl` | 292 | Press visual |
| `Sound` muted | ~143 | From MUTED store |
| `Stage.ready` | ~363 | Members whose photos decoded |

`currentName()` `app.js:635`: selected roster name or trimmed `#nameInput`.

### localStorage (`STORE_KEYS` `app.js:10-15`)

| Key | Value | Reload restores |
|---|---|---|
| `vice_capsule_pass_2026` | uppercased code | If present, boot **skips gate** (`app.js:1633`) without re-verify |
| `vice_capsule_name_2026` | display name | `findMember` or raw custom name `app.js:1624-1628` |
| `vice_capsule_muted_2026` | `'1'` / `'0'` | `Sound` init `app.js:132` |
| `vice_capsule_count_2026` | number | stars `app.js:601` |

`store` swallows private-mode throws (`app.js:18-22`). Media, message, and `uploadId` are **not** persisted.

### Pass the phone vs Another one vs reload

| Action | Pass | Name | Stars | Media/message |
|---|---|---|---|---|
| **Another one** (`goAnother` `app.js:1979`) | keep | keep | keep | already cleared by `onPassed`; lands on `media` |
| **Pass the phone** (`goPassPhone` `app.js:1985`) | keep | clear + `store.del(NAME)` | reset to 0 | cleared; lands on `who` |
| **Reload** | restore; app if stored | restore; boot `applyStep('media')` if name saved else `'who'` | restore | lost |

---

## 9. Screen flow

```
Boot app.js:2056
  restore MUTED, COUNT, NAME
  refresh(); applyStep(savedName ? 'media' : 'who')  // no title focus
  if STORE PASS present → setScreen('app')   // NO verify call; armGuard()
  else → setScreen('gate')
  Stage.init()

Step nav
  #stepNext / .inline-next / name Enter / chip 350ms → onNext()
  #stepBack → goStep(prevStep())  // no history.back
  Phone back / iPhone edge swipe → popstate; same as חזרה except on who the next press leaves
  Guard history: armGuard() is the only pushState/replaceState. Root + one {guard:true} entry.

Gate submit app.js:718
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

`enterApp` (`app.js:683`): if `!animated` or reduced motion, `setScreen('app')` immediately; else slide-out gate, then slide-in app. Boot with stored pass uses `setScreen` directly (no animation). Re-entering after BAD_PASS/LOCKED keeps the current step and in-memory media/message.

Mute: click `#muteBtn` → `Sound.setMuted` persists; `body.is-muted` swaps icons. First-touch audio unlock: `pointerdown`/`touchend`/`keydown` → `Sound.unlock` (`app.js:275-277`). iOS silent switch muting Web Audio is expected (`README-ASSETS.md:71`).

---

## 10. Identity / roster UI

- Chips: one per `ROSTER` member + `.chip-other` labelled `מישהו אחר` (`renderChips` `app.js:783`).
- `buildAvatar`: `member.photo` or `CFG.SILHOUETTE`.
- `selectMember` (`app.js:836`): writes name input, stores NAME, highlights, `Stage.takeStage(member)` if photo ready.
- `findMember` (`app.js:608`): exact case-insensitive match on `name` or any `alias`.
- Dropdown (`renderDropdown` `app.js:852`): substring match; hidden if no matches or the only match is already selected.
- Custom name: type freely; `selectedMember` set only on exact `findMember`.
- Other chip: clears member, placeholder `כתוב את השם שלך`.
- Name change while not sending clears `uploadId` (`onNameChanged` `app.js:831`).
- `nameInput` maxlength 40 matches server `MAX_NAME_CHARS`.

---

## 11. Media pipeline

Inputs (`index.html:127-137`): photo camera, video camera, gallery. `change` reads first file, resets input value, `handleFile` (`app.js:1102`).

| Step | Function | Behavior |
|---|---|---|
| Type | `detectType` `app.js:905` | `file.type`, aliases, else extension via `EXT_MIME` |
| Allow | `ALLOWED` `app.js:899` | jpeg/png/webp/heic/heif/gif + mp4/quicktime/webm/3gpp/matroska |
| Video | `handleFile` `app.js:1077` | Must be in `ALLOWED`; size `> maxBytes()` reject with ~10s copy; **no transcode** |
| Image | `toJpeg` `app.js:940` | GIF kept. HEIC/HEIF or non-allowed **must** convert to JPEG. Else convert if JPEG smaller. Max dim `MAX_IMAGE_DIM`, quality `IMAGE_QUALITY` |
| Decode | `decodeImage` `app.js:918` | `createImageBitmap` + orientation, else `<img>` |
| Size after | `handleFile` `app.js:1098` | Converted/kept image still capped at `maxBytes()` (same 22MB knob) |
| Preview | `renderPreview` | Video `duration > 20` appends long-clip hint |
| Remove | `removeMedia` | 4s undo bar |
| Undo | `undoRemove` | Restores media **and** previous `uploadId` |
| Reject | `rejectMedia` | `formMsg` + punch `#objMedia` |

Reject messages: `MSG.BAD_TYPE`; video too big uses a dedicated Hebrew string (`app.js:1080`), not `MSG.TOO_BIG`. `MSG.TOO_BIG` is used when the **server** returns `TOO_BIG` (`handleOutcome`).

---

## 12. Submit / upload pipeline

### Guards

- `submitUpload` `app.js:1818`: if `sending` return; need name + (media or message); need `pass` else gate. Send lives only on the review step.
- `newUploadId` `app.js:617`: `crypto.randomUUID` or UUID v4 fallback. Created once per attempt; **reused on RETRY** so server idempotency works.
- Double-tap: `submitUpload` + `runSend` both bail if `sending` (`app.js:1386`).
- `lockForm(true)` disables inputs/chips/tiles.
- `Wake.acquire` screen wake lock; re-acquire on visible.
- `beforeunload` if sending (`app.js:1264`).
- Name/media/message edits clear `uploadId` so a changed payload is a new vault entry.

### POST payload (`postUpload` `app.js:1302`)

Always: `passcode`, `uploadId`, `senderName`, `message`.

If media: also `fileName`, `mimeType`, `fileData` (raw Base64, no data-URL prefix). Body built by string concat to avoid giant `JSON.stringify` (`app.js:1313-1315`).

POST URL: `SCRIPT_URL?code=<pass>` (`app.js:1328`). No explicit `Content-Type`. `credentials: 'omit'`, `cache: 'no-store'`, `redirect: 'follow'`. Timeouts from CFG.

### After POST (`postUpload` `app.js:1340-1346`)

- `res.ok === true` → `passed` (includes `dup: true`).
- `res.code` other than `PENDING` → `{ type:'code', code }`.
- no response and `!navigator.onLine` → `failed` NETWORK.
- else `pollStatus`.

### Status poll (`pollStatus` `app.js:1349`)

GET `action=status&id=&code=&note=0|1&media=0|1`. Delays: 2s×4 then 4s×5. Only `SAVED` counts as passed. `PENDING` continues. Two `UNKNOWN` without seeing pending → failed UNKNOWN. Two net fails → NETWORK. Exhausted polls: `saving` if saw pending, else failed UNKNOWN.

`Still Saving` action = `checkAgain` (`app.js:1844`) which **only polls**, does not POST again. `Mission Failed` action = `submitUpload` (same `uploadId`). Outcome back / phone back on fail → `goStep('review')`.

Progress: encode 0–30%, upload estimate, verify 96% (`Progress` `app.js:1190`).

### Outcome codes: client ↔ server

| Server `code` | `ok` | Where client handles | UI |
|---|---|---|---|
| `OK` | true | gate `app.js:750`; POST `app.js:1340` | enter app / MISSION PASSED |
| `OK` + `dup:true` | true | treated as passed | PASSED, no second Drive write |
| `BAD_PASS` | false | gate `busted`; send `handleOutcome` | BUSTED vs `MSG.PASS_CHANGED` |
| `LOCKED` | false | gate `MSG[LOCKED]`; send → gate | `MSG.LOCKED` |
| `SLOW_DOWN` | false | gate `MSG[SLOW_DOWN]`; send failed overlay | `MSG.SLOW_DOWN` |
| `TOO_BIG` | false | `handleOutcome`: `goStep('media')` then `rejectMedia` | `MSG.TOO_BIG` |
| `BAD_TYPE` | false | same | `MSG.BAD_TYPE` |
| `EMPTY` | false | `goStep('say')` then `showMsg` | `MSG.EMPTY` |
| `FULL` | false | `goStep('media')` then `rejectMedia` | `MSG.FULL` (text still allowed) |
| `BAD_REQUEST` | false | failed overlay | `MSG.BAD_REQUEST` |
| `SERVER` | false | failed overlay | `MSG.SERVER` |
| `PENDING` | false on POST; true on status | POST → poll; status → keep polling | STILL SAVING if polls end pending |
| `SAVED` | true (status only) | `pollStatus` | MISSION PASSED |
| `UNKNOWN` | true (status) | poll counter | FAILED if never pending |
| (network / non-JSON) | — | gate `NO_NET_GATE`; send `NO_NET_SEND` | not BUSTED |

Client-only MSG keys: `PASS_CHANGED`, `NO_NET_GATE`, `NO_NET_SEND`, `SAVING`, `CODE_SHORT`, `NEED_NAME`, `NEED_CONTENT` (`app.js:29-46`).

`handleOutcome` default failed text is `MSG.NO_NET_SEND` only for non-code failures (`app.js:1500`). Code failures use `MSG[code]`.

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
| `MAX_NAME_CHARS` | 18 | 40 (site name input matches) |
| `MAX_BODY_CHARS` | 19 | Base64 ceiling + 64KiB |
| `PENDING_TTL_SEC` | 20 | 600 |
| `SAVED_CACHE_SEC` | 21 | 21600 |
| `UUID_RE` | 23 | uploadId must be UUID |
| `MIME_EXT` / `EXT_MIME` / `ISO_BMFF_ATOMS` | 25-46 | allowlist + sniff |

`isOpen_()` (`Code.gs:180`): `ALLOW_UPLOADS && passcode !== 'CHANGE_ME' && length >= 6`. Else every gated request returns `LOCKED`.

`passOk_`: trim + case-insensitive compare (`Code.gs:185`).

### `doGet` (`Code.gs:48`)

| `action` | Auth | Result |
|---|---|---|
| `verify` | open + pass + throttle `verify` 300/60s | `{ok:true,code:'OK'}` or `LOCKED`/`BAD_PASS`/`SLOW_DOWN` |
| `status` | open + pass + throttle `status` 120/60s and `status_h` 1500/3600s | `{ok:true,code:'SAVED'\|'PENDING'\|'UNKNOWN'}` or errors. Bad UUID → `BAD_REQUEST` |
| default (no/other action) | none | `{ok:true, service:'VICE CAPSULE 2026-2041', uploadsOpen}` |
| throw | — | `SERVER` |

### `doPost` (`Code.gs:77`)

1. `isOpen_` else `LOCKED`.
2. URL `parameter.code` must pass **before** body parse.
3. Throttle `upload` 90/60s.
4. Body length > `MAX_BODY_CHARS` → `TOO_BIG`.
5. JSON parse fail → `BAD_REQUEST`.
6. Body `passcode` must pass.
7. `id8_(uploadId)` else `BAD_REQUEST`.
8. If `fileData`: estimate bytes, `TOO_BIG`; `resolveMime_`; `sniffOk_` else `BAD_TYPE`.
9. No message and no file → `EMPTY`.
10. `LockService.tryLock(5000)` else `SLOW_DOWN`.
11. Inside lock: if `SAVED` → `{ok:true,code:'OK',dup:true}`; if `PENDING` → `PENDING`; if media, daily budget else `FULL`; reserve daily bytes; set `pending_<id8>`.
12. Write note `_note.txt` then media file if those parts not already saved (`markSaved_` parts `n` / `m`).
13. Success `{ok:true,code:'OK',files:written}`. Catch `SERVER`. Finally remove pending key.

Wrong codes use bucket `bad` 60/60s (`badPass_` `Code.gs:190`) so they cannot starve guests.

### Drive naming (`Code.gs:148-164`)

Prefix: `yyyy-MM-dd_HH-mm-ss_<id8>_<cleaned sender>` (Asia/Jerusalem).

- Text-only: `<prefix>_note.txt` with date, sender, message.
- Media: `<prefix>_<cleaned stem>.<ext>` from `MIME_EXT`.
- Photo/video + text: **two files, same prefix**; note written first.
- Retry after partial write writes only the missing part (`test_code_gs.js:159-168`).

`clean_`: strips path chars, bidi marks, collapses space (`Code.gs:264`).

### Limits vs site

| Limit | Site | Server |
|---|---|---|
| Video/file size | `MAX_VIDEO_MB` 22 | `MAX_FILE_BYTES` 23MB |
| Nightly bytes | none (UI on `FULL`) | `MAX_DAILY_BYTES` 6GB; text-only still allowed |
| Message | textarea 4000 | `MAX_MESSAGE_CHARS` 4000 |
| Name | input 40 | `MAX_NAME_CHARS` 40; empty → `'Anonymous'` |
| Pass length gate UI | client rejects `< 3` chars | `isOpen_` needs `>= 6` |

Daily counter key: `bytes_yyyyMMdd` in Script Properties. Saved parts: `u_<id8>`. Cache: `saved_<id8>`, `pending_<id8>`, `rl_<bucket>_<window>`.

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
| `assets/bg/vice-bg-portrait.svg` | `BG_PORTRAIT` `roster.js:5` | yes | placeholder SVG (`make_assets.py` `write_backdrops`) |
| `assets/bg/vice-bg-landscape.svg` | `BG_LANDSCAPE` `roster.js:6` | yes | placeholder SVG |
| `assets/bg/vice-bg-*.webp` | README target after swap | **no** | not yet |
| `assets/platoon/<id>.webp` | `photo` in roster | folder **empty** | all members `photo: ''` |
| `assets/brand/silhouette.svg` | `SILHOUETTE` | yes | placeholder |
| `assets/brand/logo.svg` | README: not loaded by page | yes | spare wordmark |
| `assets/brand/og.jpg` | `og:image` `index.html:16` | yes | placeholder raster |
| `assets/brand/icon-180.png` | apple-touch + favicon `index.html:21-22` | yes | placeholder |
| `assets/fonts/*.woff2` (7 files) | `style.css:1-58` + preloads `index.html:24-25` | yes | real subset fonts |
| `assets/fx/grain.svg` | `style.css:172` | yes | placeholder tile |

Font files present: `anton-latin-400-normal.woff2`, `heebo-{hebrew,latin}-{500,800}-normal.woff2`, `secular-one-{hebrew,latin}-400-normal.woff2`.

`make_assets.py` writes backdrops, silhouette, logo, grain, og.jpg, icon. Does **not** write platoon cutouts or fonts.

---

## 16. Audio / scene / motion

- Web Audio synthesized SFX in `Sound` (`app.js:128-253`): tap, select, shutter, tick, lock, error, fanfare. Mute persisted. Unlock on first gesture.
- Haptics `HAPTIC` (`app.js:256`); iOS has no vibration → `punch` / `.micro-shake`.
- Stage: one rAF, transform+opacity only (`app.js:318`). Preload only members with `photo`. Two lanes on `min-width: 900px`. `visibilitychange` stops/starts loop.
- Backdrop: portrait if `innerHeight >= innerWidth`.
- Reduced motion: CSS short-circuits animations; JS skips ken-burns / enterApp slide.
- `checkOrientation`: coarse pointer + short screen side `< 700` + landscape → `#rotateLayer`. Hidden while typing in input/textarea.
- `body.cinema` on MISSION PASSED widens letterbox.

With all `photo: ''`, stage shows **no actors** until real cutouts are added.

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

1. Bump `?v=` on `style.css`, `roster.js`, and `app.js` in `index.html` (`README-ASSETS.md:20`). Current: `5`.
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
| Wrong passcode / BUSTED | §9; `busted` `app.js:733`; gate submit `app.js:749` | `MSG.BAD_PASS`; `busted()`; server `passOk_` / `badPass_` | `BAD_PASS` vs network (`NO_NET_GATE`); lowercase accepted | Treat network fail as BUSTED; write Drive on bad pass |
| Gate locked / `ALLOW_UPLOADS` | `isOpen_` `Code.gs:180`; send `handleOutcome` `app.js:1874` | `ALLOW_UPLOADS` in Apps Script editor copy of `Code.gs` | `EVENT_PASSCODE` still `CHANGE_ME` also locks; deploy New version | New deployment; copy `Code.gs` into site |
| Step flow / back button | §5 app form; §9; `goStep` `app.js:1267`; `onNext` `app.js:1458`; `armGuard` `app.js:1235`; popstate `app.js:2003` | step functions; HTML step ids | `navLock`, `returnTo`, `preparing`, `canLeave` | Mirror every step into history; `history.back()` from `#stepBack` |
| Add/rename platoon member | `PLATOON_ROSTER` `roster.js:24`; `renderChips` `app.js:814` | `roster.js` member object | aliases, `findMember`, bump `?v=` | Invent photo URLs |
| Add member photos or backgrounds | §7 photo rule; §15; `README-ASSETS.md` | put files under `assets/`; set `photo` or `BG_*` | stage preload skips `''`; bump `?v=` | Fallback URLs; stage members without files |
| Upload fails / retry / duplicate files | §12; `submitUpload` / `postUpload` / `pollStatus`; server lock + `dup` | client retry keeps `uploadId`; server `savedParts_` | Still Saving polls only; Mission Failed re-POSTs same id; fail back → review | New UUID on retry; New deployment |
| Video too big | `handleFile` `app.js:1111`; `MAX_VIDEO_MB`; server `MAX_FILE_BYTES` | copy in handleFile; knobs in roster/Code.gs | 22 vs 23MB; 4K ~10s guidance in README | Raise site cap above server without Base64 room |
| iPhone HEIC | `toJpeg` `app.js:983`; `detectType`; `preparing` | conversion path | Drive must receive `.jpg`; cannot leave media while preparing | Skip convert for heic/heif |
| Mute / sound | `Sound` `app.js:139`; `renderMute` `app.js:315`; `STORE_KEYS.MUTED` | mute handler; SFX names | first-touch unlock; iOS silent switch expected | HTML `<audio>` files (none) |
| Hebrew copy change | `MSG` `app.js:29`; HTML labels; `MESSAGE_PROMPTS` / `LOADING_PHRASES` | the string site; keep keys | `index.html` static copy; bump `?v=` | Rename MSG keys without updating handlers |
| Visual / CSS | §6; `style.css` section comments | `style.css`; maybe markup classes | body classes from JS; bump `?v=` on CSS | Change ids without updating `els` in `app.js` |
| Cache still showing old files | `index.html` `?v=`; `README-ASSETS.md:41` | bump `?v=` to 6+ on all three | Pages 10 min HTML cache | Assume local file:// is production |
| Server limits | §13 limits table; `Code.gs:15-19` | `Code.gs` constants + tests | site `MAX_VIDEO_MB`; `node test_code_gs.js` | Edit only the site cap |
| Freeze night / Dec 24 | §1; §18; `README-ASSETS.md:43-47` | **only** `ALLOW_UPLOADS` unless user overrides | after night set false | Drive-by CSS/JS fixes |

---

## 20. Line-index

### `roster.js`

| Line | Symbol | Purpose |
|---|---|---|
| 1 | `window.CAPSULE_CONFIG` | Runtime knobs + SCRIPT_URL |
| 24 | `window.PLATOON_ROSTER` | Six members, all `photo: ''` |
| 34 | `window.MESSAGE_PROMPTS` | Dice placeholders |
| 43 | `window.LOADING_PHRASES` | Upload status rotation |

### `index.html`

| Line | Node | Purpose |
|---|---|---|
| 5 | CSP meta | connect-src Apps Script |
| 27 | `style.css?v=5` | CSS load |
| 29 | `body.screen-gate` | Initial screen class |
| 32-44 | SVG symbols | Icon sprite |
| 48-63 | `.scene` | Backdrop, stage, tags, flash |
| 68-75 | `.hud` | Label, stars, mute |
| 79-96 | `#gateScreen` | Passcode gate |
| 99-190 | `#appScreen` | Four-step form |
| 194-205 | `#submitBar` | Back + next / send |
| 209 | `#bustedFlash` | Busted |
| 212-227 | `#passedScreen` | Success overlay |
| 230-240 | `#outcomeScreen` | Fail / still saving |
| 243-246 | `#rotateLayer` | Rotate phone |
| 248-249 | `roster.js` then `app.js` `?v=5` | Script load order |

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
| 116 | `restartAnim` | Retrigger CSS animation |
| 123 | `svgIcon` | Build `<svg><use>` |
| 133 | `fmtMB` | Byte size label |
| 139 | `Sound` | Web Audio engine |
| 267 | `HAPTIC` | Vibration patterns |
| 277 | `feedback` | Sound + vibrate |
| 283 | `punch` | micro-shake |
| 284 | `flashScene` | Scene flash class |
| 291 | `PRESSABLE` | Press-state selector |
| 301 | `releasePress` | Clear `.is-pressed` |
| 315 | `renderMute` | Mute UI + body class |
| 329 | `Stage` | Character/backdrop loop |
| 602-633 | state | See §8 |
| 635 | `currentName` | Selected or typed name |
| 637 | `findMember` | Exact name/alias lookup |
| 646 | `newUploadId` | UUID v4 |
| 658 | `renderStars` | Wanted stars HUD |
| 669 | `setScreen` | gate vs app; arms history guard on app |
| 683 | `enterApp` | Animated gate→app; keeps current step |
| 705 | `showMsg` | Show `.msg` |
| 710 | `hideMsg` | Hide `.msg` |
| 713 | `fetchJson` | fetch + timeout + json |
| 724 | `apiUrl` | SCRIPT_URL + query |
| 728 | `GET_OPTS` | GET fetch defaults |
| 731 | `gateBusy` | Gate in-flight |
| 733 | `busted` | Wrong-code UX |
| 749 | gate `submit` listener | Verify passcode |
| 799 | `buildAvatar` | Chip image / silhouette |
| 814 | `renderChips` | Roster + other chip |
| 855 | `highlightChips` | Selected chip state |
| 863 | `onNameChanged` | Clear uploadId, refresh |
| 868 | `selectMember` | Pick roster member; 350ms `onNext` |
| 889 | `renderDropdown` | Search matches |
| 936 | `EXT_MIME` | Extension → MIME |
| 942 | `ALLOWED` | Allowed MIME set |
| 946 | `TYPE_ALIASES` | MIME aliases |
| 948 | `detectType` | File MIME + image/video kind |
| 959 | `maxBytes` | Client size cap |
| 961 | `decodeImage` | Bitmap or img decode |
| 983 | `toJpeg` | Resize / HEIC→JPEG |
| 1005 | `mediaLabel` | Preview caption |
| 1011 | `buildMediaNode` | Preview img/video element |
| 1033 | `renderPreview` | Show preview block |
| 1048 | `setMedia` | Accept media, new object URL |
| 1059 | `finalizeUndo` | Drop undo stash |
| 1069 | `removeMedia` | Soft remove + 4s undo |
| 1082 | `undoRemove` | Restore media |
| 1094 | `clearMediaHard` | Drop media after success |
| 1105 | `rejectMedia` | Form error + punch |
| 1111 | `handleFile` | Ingest photo/video; `preparing` flag |
| 1174 | `stepEl` | Step name → section |
| 1180 | `prevStep` / `nextStep` | Adjacent step names |
| 1192 | `canLeave` | Per-step validation |
| 1199 | `canReach` | Every earlier step can leave |
| 1235 | `armGuard` | Only history push/replace in the app |
| 1254 | `applyStep` | Instant boot swap; no title focus |
| 1267 | `goStep` | Animated step change |
| 1339 | `renderStepper` | Segments + sender line |
| 1397 | `renderNav` | Next/send labels + blocked state |
| 1453 | `renderSubmit` | Force nav + stepper |
| 1458 | `onNext` | Next / skip / return-to-review |
| 1470 | `renderReview` | Summary card via `textContent` |
| 1527 | `hint` | Error + shake + hint pill / inline label |
| 1562 | `refresh` | `.is-done` + `renderNav` + stepper |
| 1581 | `Progress` | Staged percent fill on `#submitBtn` |
| 1621 | `lockForm` | Disable form + step controls while sending |
| 1637 | `Wake` | Screen Wake Lock |
| 1670 | `startPhrases` | Rotate loading phrases |
| 1679 | `stopPhrases` | Stop phrases |
| 1686 | `readBase64` | FileReader Base64 |
| 1700 | `postUpload` | POST payload + timeout |
| 1747 | `pollStatus` | Confirm SAVED by uploadId |
| 1783 | `runSend` | Single-flight send wrapper |
| 1813 | `blocked` | `goStep` + hint |
| 1818 | `submitUpload` | Validate + start send |
| 1844 | `checkAgain` | Poll only after Still Saving |
| 1867 | `hideOverlays` | Close passed/outcome |
| 1874 | `handleOutcome` | Map result to UI / step |
| 1911 | `showOutcome` | Failed / still saving overlay |
| 1938 | `onPassed` | Success overlay + stars |
| 1979 | `goAnother` | Keep name, step `media` |
| 1985 | `goPassPhone` | Clear name, step `who` |
| 2024 | `TYPING_SEL` | Name/message focus |
| 2040 | `coarse` | Coarse pointer MQ |
| 2041 | `checkOrientation` | Rotate overlay |
| 2056 | boot block | Restore store, `applyStep`, setScreen, Stage.init |

Event listeners (not functions): mute click `321`; gate submit `749`; name input/blur/Enter `916-928`; remove/undo `1102-1103`; file inputs `1151`; message `1159`; dice `1164`; submit/next/back/inline `1850-1859`; form submit prevent `1861`; outcome buttons `1929-1933`; another/passPhone `2000-2001`; popstate `2003`; typing focus `2025`; orientation `2050-2053`; first-touch unlock `287`; press `294`; data-sfx click `309`; busted anim end `742`; wake visibility `1658`; beforeunload `1662`.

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
- Chip `img` error fallback to `SILHOUETTE` (`app.js:776`) vs README “no fallback URLs”: README means do not probe missing member files; empty `photo` never requests `assets/platoon/...`. Behavior if a future `photo` path 404s: chip swaps to silhouette (**observed in code**, not README).
- POST has no `Content-Type` header. Apps Script + CORS preflight behavior on real devices is **UNVERIFIED** here (checklist expects it to work on Pages HTTPS).
- Daily byte reservation happens **before** Drive write (`Code.gs:130-133`). Failed writes may still consume budget; retry of same id reserves again. Not covered as a named test. **UNVERIFIED** operational impact.
- `make_assets.py` was **not run** this turn (per instructions). Placeholder files on disk match the generator’s output paths.

---

## 22. How to keep this map fresh

Any future code change that moves a function, renames an id, or changes a limit **MUST** update `APP-MAP.md` and `.cursor/rules/app-map.mdc` in the same turn.

Also update when: roster members/photos change, `?v=` bumps, `ALLOW_UPLOADS` / passcode policy changes, CSP/`SCRIPT_URL` changes, or assets appear under `assets/platoon/` or `.webp` backdrops.

Do not re-index the whole app unless the map is missing, stale, or contradicted by code. Use §19 and §20 first.
