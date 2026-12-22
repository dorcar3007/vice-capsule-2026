# VICE CAPSULE: assets, deploy, checklist

## Assets (placeholders included; replace by changing one line)

| Path | What | Spec | Where it's referenced |
|---|---|---|---|
| `assets/bg/vice-bg-portrait.*` | Vice City sunset backdrop, phones | 1080x1920 WebP, 250KB or less | `BG_PORTRAIT` in `roster.js` |
| `assets/bg/vice-bg-landscape.*` | Same scene, desktop | 1920x1080 WebP, 250KB or less | `BG_LANDSCAPE` in `roster.js` |
| `assets/platoon/<id>.webp` | One cutout per member | Transparent, about 1000px tall, feet at the bottom edge, 200KB or less | `photo` of that member in `PLATOON_ROSTER` |
| `assets/brand/logo.svg` | VICE CAPSULE wordmark (spare; the page draws the wordmark in HTML) | SVG/PNG, transparent | not loaded by the page |
| `assets/brand/silhouette.svg` | Chip avatar for members without a photo | Square | `SILHOUETTE` in `roster.js` |
| `assets/brand/og.jpg` | WhatsApp / link preview | 1200x630 | `og:image` (absolute URL) in `index.html` |
| `assets/brand/icon-180.png` | Home-screen icon | 180x180 | `apple-touch-icon` in `index.html` |
| `assets/fonts/*.woff2` | Anton, Secular One, Heebo 500/800 (Hebrew + Latin subsets) | already downloaded | `style.css` |
| `assets/fx/grain.svg` | Film grain tile | — | `style.css` |

Rules:
- `photo: ''` means "no image yet". The member still gets a chip (silhouette) but never appears on the loading-screen stage. There are no fallback URLs, so a missing file never causes a request.
- When you add a real backdrop, change `BG_PORTRAIT` / `BG_LANDSCAPE` to the `.webp` path.
- After every change, raise `?v=4` to `?v=5` (and so on) on `style.css`, `roster.js` and `app.js` in `index.html`.
- The placeholder generator is `../vice-capsule-server/make_assets.py` (outside the site).

## Apps Script deploy

The server file is `../vice-capsule-server/Code.gs`, outside this folder on purpose. Do not copy it into the site repo.

1. Open the Apps Script project, replace the whole file with `Code.gs`.
2. In the editor only, set `EVENT_PASSCODE` to the real code. While it is `'CHANGE_ME'` or shorter than 6 characters, every request returns `LOCKED`. Use 8+ random characters (for example `VICE-7K2Q9`), not a guessable theme word like `VICE2026`; anyone with the public `/exec` URL can try codes.
   - Limits you can tune at the top: `MAX_FILE_BYTES` (23MB; the site caps videos at 22MB), `MAX_DAILY_BYTES` (6GB per night, then uploads with a file return "the vault is full", text still works).
   - Run `node test_code_gs.js` in `vice-capsule-server/` after any edit; it exercises the server with mocked Google services.
3. Deploy -> Manage deployments -> Edit (pencil) -> Version: **New version** -> Deploy. Never "New deployment", which creates a new `/exec` URL.
4. Tests in a browser:
   - `<exec URL>?action=verify&code=<code in lowercase>` returns `{"ok":true,"code":"OK"}`.
   - `<exec URL>?action=verify&code=WRONG` returns `BAD_PASS`.
   - `<exec URL>?action=status&id=00000000-0000-4000-8000-000000000000&code=<code>&note=1&media=0` returns `UNKNOWN`.

## GitHub Pages

- `git mv -f Style.css style.css` (only if GitHub still shows the capital S), commit, push.
- Files must sit at the root of the branch Pages serves.
- Pages caches `index.html` for about 10 minutes. Raise `?v=` on every change and wait before testing.

## Schedule

- December 22: build and desktop verification.
- December 23: deploy `Code.gs` and the site, device tests on the Pages URL, fix, **freeze the code in the evening**.
- December 24: no code changes. The only allowed edit is `ALLOW_UPLOADS`.

## Device checklist

Test only on the real GitHub Pages URL (or an HTTPS tunnel). `http://192.168.x.x` is not a secure context: Wake Lock and `crypto.randomUUID` behave differently there. Use localhost only for desktop.

Phones: iPhone Safari, Android Chrome, a cheap or older Android, desktop Chrome.

- [ ] Every file loads with 200 (Network tab), on first load and after a hard refresh.
- [ ] Wrong code: BUSTED, nothing written to Drive. Right code in lowercase is accepted.
- [ ] Wi-Fi off at the gate: "no connection", never BUSTED.
- [ ] Reload: straight to the main screen without re-entering the code.
- [ ] Characters cycle smoothly; a member without a photo never appears on stage.
- [ ] Characters pause in the background and resume.
- [ ] iPhone HEIC photo arrives in Drive as a `.jpg` that opens.
- [ ] 15-second video (iPhone `.mov`, Android `.mp4`) plays from Drive. Check your own camera settings: 4K is about 40MB for 15 seconds and gets rejected ("film about 10 seconds").
- [ ] Text-only upload creates a `.txt` with the right Hebrew name and date.
- [ ] Photo + text gives two files with the same prefix (`date_time_<id8>_<name>`).
- [ ] Five quick double-taps on send produce exactly one upload.
- [ ] Airplane mode mid-upload: MISSION FAILED with the media kept; RETRY works and does not duplicate.
- [ ] Screen lock during a video upload doesn't kill it (Wake Lock).
- [ ] "Pass the phone" clears the name and the stars and keeps the code. "Another one" keeps the name.
- [ ] `ALLOW_UPLOADS = false` deployed as a new version: the gate shows "the capsule is locked".
- [ ] Mute works and is remembered; sound unlocks on the first touch on iOS. The iPhone silent switch mutes Web Audio; that's expected.
- [ ] Peak load: 5 or 6 phones upload videos at the same moment; each ends in MISSION PASSED, STILL SAVING, or a clean retry.
- [ ] The QR code opens the GitHub Pages URL, not `/exec`. The printed sign shows the short URL as text under the QR code.
- [ ] After the night: `ALLOW_UPLOADS = false`, new version, confirm the gate shows "locked".

## Long-term storage (15 years)

- Set up Google's Inactive Account Manager for the account that owns the Drive folder.
- Make sure the Drive folder is **not** shared as "Anyone with the link".
- Within a week, copy the folder to two places outside Google: an external drive and a second cloud.
- Set a yearly calendar reminder to check the copies open.
