# VICE CAPSULE: assets, deploy, checklist

## Assets

| Path | What | Spec | Where it's referenced |
|---|---|---|---|
| `assets/platoon/<id>.webp` | One cutout per member. Exceptions: `david_maor` uses `maor.webp`; `farber` uses `ferber.webp` | Transparent WebP, 750×1000 canvas, head centred (`headW` 300px, hair near y=70), quality 90 | `photo` of that member in `PLATOON_ROSTER` |
| `assets/platoon/<id>-face.webp` | Face crop for the name chip. Exceptions: `david_maor` uses `maor-face.webp`; `farber` uses `ferber-face.webp` | 192×192 WebP, whole head in frame | `avatar` of that member |
| `assets/brand/logo.svg` | VICE CAPSULE wordmark (spare; the page draws the wordmark in HTML) | SVG/PNG, transparent | not loaded by the page |
| `assets/brand/silhouette.svg` | Chip avatar for members without a photo | Square | `SILHOUETTE` in `roster.js` |
| `assets/brand/og.jpg` | WhatsApp / link preview | 1200×630, under 300KB | `og:image` (absolute URL) in `index.html` |
| `assets/brand/icon-180.png` | Home-screen icon | 180×180 | `apple-touch-icon` in `index.html` |
| `assets/fonts/*.woff2` | Anton, Secular One, Heebo 500/800 (Hebrew + Latin subsets) | already downloaded | `style.css` |
| `assets/fx/grain.svg` | Film grain tile | — | `style.css` |

The old SVG backdrops in `assets/bg/` stay on disk unused. `BG_PORTRAIT` and `BG_LANDSCAPE` are empty, so the CSS scene is the background.

### Platoon pipeline

Source PNGs and any zip stay **out of** `main`. Convert with `../vice-capsule-server/convert_platoon.py` (outside the site):

1. Keep only the largest opaque figure and drop leftover fringe.
2. Measure the head band, scale so the head is 300px wide, and place the head centre at x=375 with the hair near y=70 on a 750×1000 canvas. Save `<id>.webp` at quality 90.
3. Crop a square around the head, grown so the chin stays inside the chip circle, and save `<id>-face.webp` at 192×192 quality 85.
4. Flag files that are not RGBA, opaque pixels on the top edge or on the left/right edges in the top 60%, and light semi-transparent fringe. Write `faces_sheet.png` for a 64px circle review.

`esco.png` maps to id `esko` and files `esko.webp` / `esko-face.webp`. Source names stay `maor` / `ferber`, but the roster and Drive ids are `david_maor` / `farber`: `maor.png` maps to id `david_maor` with files `maor.webp` / `maor-face.webp`, and `ferber.png` maps to id `farber` with files `ferber.webp` / `ferber-face.webp`. `convert_platoon.py` writes those roster filenames. Do not run it on event day.

Frozen Drive ids (do not rename): `shitrit`, `dor`, `david_maor`, `esko`, `farber`, `kobi`, `ari`, `benun`, `gal`, `imri`, `levy`, `lior`, `meydad`, `omer`, `or`, `tsah`, plus `_other`.

Chip names stay Hebrew: שטרית, דור, דוד מאור, אסקו, פרבר, קובי, אריה, בנון, גל, אימרי, לוי, ליאור, מידד, עומר, אור, צח.

Aliases on both `roster.js` and `Code.gs`:

| Drive id | Chip | Aliases |
|---|---|---|
| `dor` | דור | dor, דור |
| `esko` | אסקו | esko, esco, אסקו |
| `david_maor` | דוד מאור | david_maor, maor, david, דוד מאור, מאור, דוד |
| `shitrit` | שטרית | shitrit, שטרית |
| `levy` | לוי | levy, levi, לוי |
| `benun` | בנון | benun, בנון |
| `tsah` | צח | tsah, צח |
| `kobi` | קובי | kobi, קובי |
| `farber` | פרבר | farber, ferber, פרבר |
| `omer` | עומר | omer, עומר |
| `imri` | אימרי | imri, אימרי |
| `gal` | גל | gal, edelshtein, גל, אדלשטיין, גל אדלשטיין |
| `meydad` | מידד | meydad, מידד |
| `lior` | ליאור | lior, ליאור |
| `or` | אור | or, valerstein, אור, ולרשטיין, אור ולרשטיין |
| `ari` | אריה | ari, אריה, ארי |

Link preview and icon: HTML mockups in `../vice-capsule-server/_ogwork/`, served over HTTP, screenshotted with headless Chrome or Edge (`--headless=new --hide-scrollbars --virtual-time-budget=3000`). The icon is rendered at 540×540 and resized to 180×180 with LANCZOS. `og.html` is 1200×630, then JPEG under 300KB.

**Do not run `make_assets.py` again.** It overwrites `og.jpg` and `icon-180.png`.

Rules:
- `photo: ''` means "no image yet". The member still gets a chip (silhouette) but never appears on the loading-screen stage. There are no fallback URLs, so a missing file never causes a request.
- No zip files in `main`. Anything in this folder is published with the site.
- After every change, raise `?v=` on `style.css`, `roster.js` and `app.js` in `index.html` (now `?v=28`).
- Before every publish, run `node check_roster.js` in `vice-capsule-server/`. It fails unless roster ids match `MEMBERS` keys, Hebrew names and aliases match, every photo/avatar file exists, no alias belongs to two people, and `setupFolders()` expected count is `MEMBERS + _other`.
- Every member with a `photo` also needs `hair` in `roster.js`: the first row, in %, with alpha > 24 when the photo is drawn at 75×100 (now 10 for esko, imri and kobi, 7 for the rest). Without it the gate measures the photo itself on that character's first swap, a main-thread decode that freezes the crossfade for 15ms on a laptop and about 100ms on a slow phone. To measure a new photo, open the site and run in the console: `(async (s) => { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement('canvas'); c.width = 75; c.height = 100; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 75, 100); const d = x.getImageData(0, 0, 75, 100).data; for (let y = 0; y < 100; y++) for (let k = 0; k < 75; k++) if (d[(y * 75 + k) * 4 + 3] > 24) return y; return 7; })('assets/platoon/<id>.webp')`.
- Gate and loading art are tuned in `roster.js` → `CAPSULE_CONFIG.GATE_ART` / `LOADING_ART` (each line says its unit and safe range; out-of-range values fall back to the default). `SIZE` and `LIFT_PX` resize or move the gate character without touching the framing rules (the gate art box is placed once per layout; `SIZE` below 1 leaves the shoulders above the panel); `FADE_MS`, `HOLD_MS`, `DRIFT_X_PCT`, `DRIFT_Y_PCT` and `ZOOM` set the crossfade, the time on screen and the drift. The gate and the loading screen run the same art engine, and the gate's motion defaults equal the loading ones (800ms fades, a new character every 5s, 3% / 1.5% drift, +0.045 zoom). The Mission Passed glow strength is `--passed-hero-glow` at the top of the Mission Passed section in `style.css`.
- A chip face that sits off-centre is fixed in `roster.js`, not by re-cropping: set the member's `face: { x, y, zoom }`. `x`/`y` are the point of the 192 crop (in % from left/top, normally between the eyes) that should land 50% across and 42% down the circle; `zoom` scales around that point. Safe ranges are in the comment above `PLATOON_ROSTER`. The crops end in opaque shoulders, so pulling a face up without enough zoom shows the cut edge at the bottom of the circle; check the chip at 40px and 52px.

## Apps Script deploy

The server file is `../vice-capsule-server/Code.gs`, outside this folder on purpose. Do not copy it into the site repo.

1. Open the Apps Script project, replace the whole file with `Code.gs`.
2. In the editor only, set `EVENT_PASSCODE` to the real code. While it is `'CHANGE_ME'` or shorter than 6 characters, every request returns `LOCKED`. Use 8+ random characters (for example `VICE-7K2Q9`), not a guessable theme word like `VICE2026`; anyone with the public `/exec` URL can try codes.
   - Limits you can tune at the top: `MAX_FILE_BYTES` (23MB; the site caps videos at 22MB), `MAX_DAILY_BYTES` (6GB per night, then uploads with a file return "the vault is full", text still works), `MAX_FILES` 30, `MAX_VIDEOS` 4, `MAX_BATCH_BYTES` 100MB. After this batch release, deploy Apps Script **New version first**, confirm the default GET returns `batch:true` and `maxFiles:30`, then publish Pages. Until that GET bit is live, guests can still pick and keep several local files; a multi-file send opens loading, uploads nothing, and shows Mission Failed with retry.
   - Run `node test_code_gs.js` and `node check_roster.js` in `vice-capsule-server/` after any edit; the first exercises the server with mocked Google services, the second blocks a site/server roster drift.
3. Deploy -> Manage deployments -> Edit (pencil) -> Version: **New version** -> Deploy. Never "New deployment", which creates a new `/exec` URL.
4. In the editor, run `setupFolders()` once. Confirm Drive shows the 16 frozen person folders plus `_other`. Run it again: still those 17 names, and the return value is that name list. Then run `verifyFolders()`: every line is an existing folder, with no new `maor` or `ferber` folders. The event does not open until those folders exist.
5. Tests in a browser:
   - `<exec URL>?action=verify&code=<code in lowercase>` returns `{"ok":true,"code":"OK"}`.
   - `<exec URL>?action=verify&code=WRONG` returns `BAD_PASS`.
   - `<exec URL>?action=status&id=00000000-0000-4000-8000-000000000000&code=<code>&note=1&media=0` returns `UNKNOWN`.
   - `<exec URL>` default GET returns `"batch":true` and `"maxFiles":30`.

## GitHub Pages

- `git mv -f Style.css style.css` (only if GitHub still shows the capital S), commit, push.
- Files must sit at the root of the branch Pages serves.
- Pages caches `index.html` for about 10 minutes. Raise `?v=` on every change and wait before testing.

## Schedule

- December 22: build and desktop verification.
- December 23: deploy `Code.gs` and the site, device tests on the Pages URL, fix.
- December 24: event night. Code and deploy changes are allowed.

## Device checklist

Test locally first, then on the real GitHub Pages URL (or an HTTPS tunnel). `http://192.168.x.x` is not a secure context: Wake Lock and `crypto.randomUUID` behave differently there. Android over USB can use `adb reverse`; iPhone can use a cloudflared tunnel.

Phones: iPhone Safari, Android Chrome, a cheap or older Android, an iPhone SE-height screen (667px), 320px width, landscape, desktop Chrome.

- [ ] Every file loads with 200 (Network tab), on first load and after a hard refresh. First load stays under 3MB.
- [ ] Wrong code: BUSTED, nothing written to Drive. Right code in lowercase is accepted.
- [ ] Wi-Fi off at the gate: "no connection", never BUSTED.
- [ ] Reload: straight to the main screen without re-entering the code, and the stage does not glide.
- [ ] Gate at 390×844, 375×667, 360×780 and 320×568: the hair sits 12–24px under the HUD, head, neck, shoulders and upper chest show above the panel, the fade starts at the panel top, the nose is on the centre line, side edges fade, and the panel sits at least 40px above the bottom plus the safe area.
- [ ] Gate idle: characters crossfade every 5s exactly like the loading screen, drift slowly, never show an edge, and the face stays above the panel for the whole drift. Typing the passcode does not stutter the art. On a fresh load (first time each character appears) the crossfade does not pause for a split second.
- [ ] Opening the app from the gate (passcode or a saved code): the gate character stays until the app's first backdrop character fades in under it, with no flash or empty frame. A LOCKED / BAD_PASS send returns to the gate with a character already on screen.
- [ ] All 16 names are visible on step 1 at 390×844. At 320px any scrolling is vertical only. The search placeholder is `חיפוש או שם אחר…`. One chip tap selects that person and goes to the media step with no Continue tap. A second person cannot be added. Back shows the same person selected; picking another person replaces and advances. A custom name still needs Continue or Enter.
- [ ] One send lands only in that person's folder. A custom name lands only in `_other`.
- [ ] Refresh on review keeps people, message and every attached file. Refresh mid-upload, then reopen: loading, not the form; resume at the note then the first missing media part, then Mission Passed. Kill the tab after Drive saved, then reopen: Mission Passed, no second copy. Remove media, then refresh: the file stays gone. If IndexedDB is slow and pass + inflight are set, stay on loading and do not open an editable step.
- [ ] Returning with a saved person and no draft media opens step 2. Back can change the person before any part is saved. After a saved part, changing person/message/files needs discard. Pass the phone starts a new person on step 1.
- [ ] `צלם` / `סרטון` each open the native OS camera or file picker (`capture` is a hint). There is no סלפי tile; the OS camera may still flip. Cancel leaves existing attachments. WhatsApp's in-app browser may ignore `capture`; Gallery stays available, and the sign says to open in Safari or Chrome. Gallery opens with multi-select and can attach several files even before the server reports `batch:true`. Caps: 100MB per send, 30 files, 4 videos, 22MB per file. Extra files in a pick keep the ones that fit and report the skip. Sign text: about 10 seconds, not 4K.
- [ ] Characters arrive one at a time, fade in and out smoothly, and never sit behind form text. Fast 3G: the first screen shows a character within about 2 seconds.
- [ ] Choosing a name shows that person alone, then the cycle resumes. Restoring a saved name at boot does not.
- [ ] Tapping "נעל בקפסולה" shows the loading screen on the same frame; it stays up at least 1.2s, three sends in a row start with different characters (never the sender first), characters crossfade every 5s (800ms fades, also with Windows/iOS reduced motion on) while drifting slowly (no edge of the art ever shows, nothing stops between characters), and nothing shifts when the sentence changes. Success crossfades into Mission Passed (two summary lines) with no frame of the form; failure crossfades into Mission Failed; "עוד אחד" fades the overlay while the panel slides in on step 2. Step changes resize the panel in one movement. A 22MB video on a cheap Android keeps a smooth progress fill. Step 2 with a photo or video uses the compact attachment card and does not scroll at 375×667 or 320×568. Focusing step 1 search or the step 3 message does not jump the panel.
- [ ] Images do not jump while loading (`width`/`height` are set).
- [ ] iPhone HEIC photo arrives in Drive as a `.jpg` that opens.
- [ ] 15-second video (iPhone `.mov`, Android `.mp4`) plays from Drive. Check your own camera settings: 4K is about 40MB for 15 seconds and gets rejected ("film about 10 seconds").
- [ ] Text-only upload creates a `.txt` with the right Hebrew name and date.
- [ ] Photo + text gives two files with the same prefix (`date_time_<id8>_<name>`).
- [ ] Five quick double-taps on send produce exactly one upload.
- [ ] Airplane mode mid-upload: stay on loading and retry; after 2–3 visible `resumeSend` cycles, Mission Failed with media kept. Return with network auto-continues or one Failed+Retry. Files kept; no duplicate.
- [ ] Screen lock may pause the upload; return continues on the same loading screen; one Drive copy. Kill tab mid-send, reopen: loading then Passed if files remain. Private mode kill: reattach, no crash. Loading status, joke, and keep-open line fit at 375×667 and 320×568.
- [ ] "Pass the phone" clears the person and the draft, keeps the code, leaves the five HUD stars unchanged, and restores the search placeholder. "Another one" keeps the same person.
- [ ] `ALLOW_UPLOADS = false` deployed as a new version: the gate shows "the capsule is locked".
- [ ] Mute works and is remembered; sound unlocks on the first touch on iOS. The iPhone silent switch mutes Web Audio; that's expected.
- [ ] Reduced motion: fades remain; gate and loading drift follow `DRIFT_IN_REDUCED_MOTION` (on by default); the name-tap stage pan/zoom and the gate box glide stop.
- [ ] VoiceOver still announces "שלב N מתוך 4".
- [ ] Paste the Pages URL into WhatsApp with `?v=28` and check the new `og.jpg` card. If the in-app browser cannot upload, the sign says to open in Safari or Chrome.
- [ ] Peak load: at least 6 phones, each tagging one person, upload a mix of photo, video and text; each ends in MISSION PASSED, STILL SAVING then PASSED, or a clean retry. No stuck loading, no SLOW_DOWN dead-end, one file set per send. The gate still accepts a new code during the burst.
- [ ] Night: operator laptop stays on the Drive folder. If many phones show Still Saving, wait; do not redeploy. Do not raise the 22MB cap.
- [ ] The QR code opens the GitHub Pages URL, not `/exec`. The printed sign shows the short URL as text under the QR code.
- [ ] After the night: `ALLOW_UPLOADS = false`, new version, confirm the gate shows "locked".

## Long-term storage (15 years)

- Set up Google's Inactive Account Manager for the account that owns the Drive folder.
- Make sure the Drive folder is **not** shared as "Anyone with the link".
- Within a week, copy the folder to two places outside Google: an external drive and a second cloud.
- Set a yearly calendar reminder to check the copies open.
