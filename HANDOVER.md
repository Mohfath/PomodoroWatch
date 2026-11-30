# Handover: Pomodoro app for Huawei Watch GT 3

Written 2026-11-30. Read this first, then `SPEC.md` and `FINDINGS.md` (both older; where they disagree with this file, this file wins).

## Timer speed: normal (SPEED = 1)

`var SPEED` in `entry/src/main/js/MainAbility/pages/index/index.js` is 1 (real time). Raising it speeds timers up for testing and stores data under `pomodoro_test` instead of `pomodoro_v1`, so saved focus/rest minutes differ between the two. Do not name a local variable `now` there (it hides the `now()` function).

## Next step

**Current state (end of 2026-11-30, supersedes older notes below):** Start, Configure, Focus, Paused and Focus done are previewed and accepted (Focus done has a five-ring halo; widened button labels). Remaining: check Focus done buttons (START REST, +5 min, End day); decide Rest design (Skip/Pause/Sound vs current); build Rest over and Today summary (watch the page size limit); sign and test on the real watch. Tip: to preview a screen, temporarily force `this.screen` in `refresh()`.


See "Drawn digits" below.

**Drawn digits (previewed and working on Focus).** The Focus screen timer is now drawn from small bars (`common/digits.js`, test in `test/digits.test.js`, CSS section "Drawn digits"), because text above 38px did not render in the Previewer (44, 56, 60, 72, 96 tried). The real watch may render large text fine. Paused and Rest still use 38px text; add the digits there only after the user approves the look. Paused screen is built and previewed. This section supersedes the old Next step. Now also on Paused (dimmed, `.pausedDigits`/`.dimLit`) and Rest, not yet previewed. The two digit blocks in index.hml must be edited together. Next: preview Paused and Rest; re-test Stop/Pause/Skip and check Rest still shows 38px text; The user likes the grey unlit bars: KEEP them (`.segH`/`.segV` background in index.css, now #1F1F22; do not make them black). Each bar holds an `if` child that lights it. Frozen bars were caused by `TypeError: Expected a function` from string methods in the first digits.js (bound inline style was never proven broken). JS errors show in `%LOCALAPPDATA%\Huawei\DevEcoStudio3.1\log\previewer.log`. Pre-change screen files are in `backup-38px/` (copy back to revert).

**Latest (approved by user in Previewer):** start page has no play icon; START / minutes are black and drawn twice for fake bold (no font-weight on Lite); other text is 24px (renders fine); wider gaps around START. Drawn digits are now 44x80 (the Focus/Rest/Paused screenshots predate that resize: confirm). Previous start page is in `backup-start/`. Still to do: Focus done, Rest over, Today summary.

## Where everything is

**Main working folder: `%USERPROFILE%/DevEcoStudioProjects/PomodoroWatch`** (moved here 2026-11-30). The old Google Drive folder is no longer used: edit files here directly, no copying. Where older text mentions the "Drive copy", "both copies" or `app/src/main/js/default/`, it means `entry/src/main/js/MainAbility/` here.

| What | Path (relative to this folder) |
|---|---|
| App source (what gets built) | `entry/src/main/js/MainAbility/` |
| Design | `stitch_smartwatch_pomodoro_timer_ui.zip` |
| Tests (`node --test`) | `test/` |
| Icon generator scripts | `tools/` |
| Old screen versions (git-ignored) | `backup-38px/`, `backup-start/`, `backup-focusdone-v1/` |
| Old Drive source tree (git-ignored) | `backup-drive-app/` (original `config.json`; `index.hml` with big Paused digits) |
| Built package | `entry/build/default/outputs/default/entry-default-unsigned.hap` |

**Git:** `main` of https://github.com/Mohfath/PomodoroWatch (PUBLIC repo: no personal details or secrets in files).

**Page size limit (inferred):** black screen with `TypeError: wrong type of argument` at 50,676 bytes of compiled preview `index.js`; 45,903 and 46,271 launch fine. Focus, Rest and Paused share one block (and one digit copy) to stay small; Paused digits are therefore white, not dimmed (not yet previewed). Check the size and `previewer.log` after adding any screen.

**Cycle count (user decision):** after the last interval the count keeps going (5, 6, 7, without "/4") until End day; no automatic wrap or day end.

## Build and test

- Timer logic tests: `node --test` in this folder (passed at handover). They cover `timer.js` only, not the screens.
- The screen script was smoke-tested once by stubbing `storage`, `vibrator`, `setInterval` and `Date.now` in Node.
- **The user builds in DevEco:** Build > Build Hap(s)/APP(s) > Build Hap(s), then View > Tool Windows > Previewer.
- Command-line build does not work (`pnpm.cmd execute failed`). Claude has not been able to build or see the Previewer; rely on the user's screenshots.
- **After adding a new image**, close the Previewer, run Build Hap(s), reopen. A hot refresh does not package new images.

## Environment set up in this session

- DevEco Studio 3.1.0.501 in `C:\Program Files\Huawei\DevEco Studio` (installer in `Downloads\DevEco-3.1`).
- Node 16.19.1 for DevEco at `C:\Users\Matt\nodejs` (the system Node is separate).
- SDK in `C:\Users\Matt\AppData\Local\Huawei\Sdk` (OpenHarmony 8 and 9, `hmscore\3.0.0_8`).
- **DevEco region was changed from US to CN** to get the HarmonyOS toolchain (it fixed "SDK license agreement is not accepted"). Backup: `AppData\Roaming\Huawei\DevEcoStudio3.1\options\country.region.xml.bak`.
- Project: Lite Wearable, FA model, JS, API 8, bundle `com.example.pomodoro`.
- C: drive was low on space (about 20 GB free).

## Lite Wearable limits learned (Previewer, not yet the real watch)

- Font size: 30px and 38px work. What else was tried:
  - 96px, default font, **no explicit height**: nothing showed. The height fix and the drop to 38px happened together, so 96px was never retried with a height.
  - 72px, `HYQiHei-65S`, with height: blank.
  - 48px, default font, with height: rendered small. Reading the previewer's `font.bin` size table as "48px is the largest" was wrong.
- **The user rejected using images for digits. Do not do that.**
- Give text, rows and containers explicit width and height, or they vanish or clip.
- No data binding in `class` (`class="{{ ... }}"` fails the build). Use two elements with `if`.
- The "•" character did not render; draw a small round `div`.
- Icons are small PNGs in `common/`, used with `<image src="/common/x.png">`.
- Ring: `<progress type="arc">` inside a `<stack>`, with `center-x`, `center-y`, `radius`, `start-angle`, `total-angle`, `stroke-width`.
- No glow or blur was attempted.

## Screen status against the design

| # | Screen | Status |
|---|---|---|
| 1 | Main | Matched and previewed. The drawn dot between "READY" and "4 INTERVALS" was added afterwards and not yet confirmed visually. Glow and partial arc left out |
| 2 | Configure | Matched and confirmed. Focus steps by 5 (5 to 90), rest by 1 (1 to 30) |
| 3 | Focus running | Chip at top, 38px timer, flame + "Flow state", Stop/Pause/Skip icons, orange ring on top, previewed and buttons confirmed. Drawn digits added since: previewed, counting correctly |
| 4 | Paused | Built and previewed (38px time). RESUME / End Day taps not reported |
| 5 | Focus done | Built (check badge, 3 faint rings as glow, icons on START REST / 5 min), not previewed |
| 6 | Rest running | Shares screen 3's layout in green already. Design differs: **Skip, Pause, Sound** (no Stop), "Cycle N of 4", "Breathe Deeply". Needs the user's decision on Stop and Sound |
| 7 | Rest over | To do: "RECHARGED" chip, leaf icon, icons on buttons, faint green glow |
| 8 | Today summary | To do: stats card, coloured dots, right-aligned values. Large "3h 20m" is limited to 38px |

**Tap testing.** Reported working earlier, with the old plain-text buttons: Skip, Stop, end-day summary (Unfinished 2), focus finishing, and the setting surviving a Previewer restart. Pause/Resume was asked for but never reported separately.

Seen rendering since the rebuild: Main, Configure, Focus running (before the ring moved on top).

**Not tap-tested since being rebuilt** (now `div` + `onclick`): START, CONFIGURE, End day, the four -/+ buttons, SAVE. Stop, Pause, Skip were confirmed before the drawn digits; re-test. The ring now also covers the running screen. Do not treat screens 1 to 3 as settled.

## Open questions

- **The user wants a bigger timer** (design is 64px), without digit images. Drawn digits work on Focus.
- Glow on Focus done (and green on Rest over): layered rings (recommended) or a glow image? **Asked, not answered.**
- "+5 min": the code runs 5 extra minutes of the phase that just ended. Never confirmed by the user.
- Long break after the last interval? The design shows none.
- "Working hours window" from the original brief is not in the design.

## Not verified / known gaps

- Nothing has run on the real watch. Vibration and background timers are unconfirmed (`@system.vibrator` is wrapped in try/catch).
- The `.hap` is unsigned. Signing needs a certificate and a profile listing the watch's UID, via the developer account.
- The original `app/src/main/config.json` had a `distroFilter` for the round 466x466 screen; the DevEco project's `config.json` does not. Unknown whether that matters.
- A new day resets counters only when the app starts, not if it stays open past midnight.
- Storage size limit was a worry; persistence passed in the Previewer but is untested on the watch.

## How the user likes to work

- Ask before building when something is ambiguous. Keep changes small.
- Go through screens one at a time; they send Previewer screenshots.
