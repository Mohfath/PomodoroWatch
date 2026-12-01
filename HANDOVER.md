# Handover: Pomodoro app for Huawei Watch GT 3

Written 2026-12-01. **Read this first**, then `SPEC.md` and `FINDINGS.md` (both older; where they disagree with this file, this file wins).

## Start here

1. This folder (the one holding this file) is the only working copy. Open it in DevEco and edit files here directly. DevEco rejects paths containing spaces.
2. The user confirmed on 2026-12-01 that DevEco builds from this folder. The Previewer has not been reported on since the move.
3. Next work, one screen at a time:
   - Check the Focus done buttons: START REST, +5 min, End day.
   - Rest screen is done. Compiled page was 45,891 bytes on 2026-12-01: free up room before adding screens.
   - Build Rest over, then Today summary (watch the page size limit below).
   - Real-watch test: **blocked**, see "Watch testing" below.

## How the user likes to work

- Ask before building when something is ambiguous. Keep changes small.
- They build in DevEco and send Previewer screenshots.
- Run it and show it works before saying done. Commit or push only when asked.
- **The repo is public** (`main` of https://github.com/Mohfath/PomodoroWatch): no personal details or secrets in files.

## Where everything is

| What | Path (relative to this folder) |
|---|---|
| App source | `entry/src/main/js/MainAbility/` (`common/`, `pages/index/`) |
| Design (screens + `DESIGN.md`) | `stitch_smartwatch_pomodoro_timer_ui.zip` (extract to a temp folder) |
| Tests (`node --test`) | `test/` (timer logic and digit segments only, not screens) |
| Icon generator scripts | `tools/` |
| Old screen versions (git-ignored) | `backup-*/` |
| Built package | `entry/build/default/outputs/default/entry-default-unsigned.hap` |

## Screen status

| # | Screen | Status |
|---|---|---|
| 1 | Start | Approved. No play icon; START in black, drawn twice for fake bold |
| 2 | Configure | Confirmed. Focus steps by 5 (5 to 90), rest by 1 (1 to 30) |
| 3 | Focus running | Accepted. Big drawn digits; Stop, Pause, Skip |
| 4 | Paused | Previewed with big white digits (not dimmed). RESUME / End Day taps not reported |
| 5 | Focus done | Look accepted (five-ring halo). Button widths widened after the last screenshot. Buttons untested |
| 6 | Rest running | Shares screen 3 in green. End Day and Skip only: **no Pause or Stop on Rest** (user decision; no Sound either). End Day uses the Start screen's moon icon, here and on Paused. Both previewed. "Cycle N of 4" and wind icon + "Breathe Deeply" previewed; Pause removal previewed |
| 7 | Rest over | To do: "RECHARGED" chip, leaf icon, icons on buttons, faint green glow |
| 8 | Today summary | To do: stats card, coloured dots, right-aligned values |

## Decisions

- After the last interval the count keeps going (5, 6, 7, without "/4") until End day.
- No images for digits. Digits are drawn from bars (`common/digits.js`, 44x80). Keep the grey unlit bars.
- `SPEED = 1` in `pages/index/index.js` (real time). Raise it only for testing; it then stores data under `pomodoro_test`.
- Still open: "+5 min" runs 5 extra minutes of the phase that just ended (never confirmed); long break after the last interval; "working hours window" from the first brief.

## Lite Wearable limits learned (Previewer, not the real watch)

- **Page size:** black screen with `TypeError: wrong type of argument` at 50,676 bytes of compiled preview `index.js`; about 46,600 works. The exact limit is not confirmed. Focus, Rest and Paused share one block to stay small.
- Compiled file: `entry/.preview/intermediates/res/debug/lite/assets/js/MainAbility/pages/index/index.js`.
- **JS errors** appear in `%LOCALAPPDATA%\Huawei\DevEcoStudio3.1\log\previewer.log` (see "Environment" before trusting what a Claude session reads there). A launch's errors are logged before its "launch finished" line; match them by process id.
- Some string methods threw `TypeError: Expected a function` (digit code uses numbers and arrays only).
- Text above 38px did not render. 24px, 30px and 38px work. No `font-weight`.
- Give text, rows and containers explicit width and height.
- No data binding in `class`; use elements with `if`. Bound inline `style` is untested.
- Do not name a local variable `now` in `index.js` (it hides `now()`).
- After adding an image, close the Previewer, run Build Hap(s), reopen.
- Ring: `<progress type="arc">` inside a `<stack>`; drawn last it does not block taps.
- To preview a screen, temporarily force `this.screen` in `refresh()`, then remove it.

## Environment

- DevEco Studio 3.1.0.501 in `C:\Program Files\Huawei\DevEco Studio`. Lite Wearable, FA model, JS, compile API 8, compatible API 6 (Huawei forum staff say the GT 3 stops at API 6; built at 6 and Previewer reported working on 2026-12-01; nothing installed on the watch), bundle `com.example.pomodoro`.
- Node 16.19.1 for DevEco in `%USERPROFILE%\nodejs`. SDK in `%LOCALAPPDATA%\Huawei\Sdk`.
- **Claude desktop redirects its own AppData writes** into `%LOCALAPPDATA%\Packages\Claude_*\LocalCache`. That is why DevEco found an empty SDK folder on 2026-12-01; the user copied the SDK to the real folder. A Claude session may therefore see old Previewer logs or SDK files that DevEco does not use: check file times, or ask for the error text.
- DevEco region must be CN (US gave "SDK license agreement is not accepted").
- **Stale `.hap`:** an incremental build skips packaging when a `.hap` already exists (the `LegacyPackageHap` task does not watch the `.bin`). Run **Build > Clean Project** before Build Hap(s), and check the `.hap` time.

## Watch testing (blocked since 2026-12-01)

**Blocker:** installing needs HUAWEI DevEco Assistant (`com.huawei.deveco.assistant`) on an Android phone, which also gives the watch's UDID. AppGallery says it is not available in the user's region.

Tried or ruled out:
- AppGallery search and direct link on a non-Huawei Android phone (Huawei AppGallery and Huawei Health installed, HMS Core and the assistant not installed).
- A [forum comment](https://forums.developer.huawei.com/forumPortal/en/topic/0204158758400546054) links a GitCode `base.apk`: not an official source, and the user found it needs a Chinese phone number. Nothing was downloaded.
- Mirror sites: old builds, not trusted. VPN or fake location, and changing the main account's region: advised against.

**Next:** the user asks Huawei developer support (**Support > Submit ticket online**). A draft was given in chat; sending it is not confirmed. It asks for an official copy of the assistant, the supported way to install a debug app on a GT 3 and get its UDID, and whether compatible API 6 is accepted.

Once unblocked:
- Get the UDID, then in AppGallery Connect make a debug certificate and a profile, and sign in DevEco. The bundle name may need changing from `com.example.pomodoro`.
- **Before signing:** keep key, certificate and profile files outside this folder. DevEco may write signing paths and encrypted passwords into the tracked `build-profile.json5`: do not commit that.
- Huawei forum staff: the GT 3 stops at API 6, and a higher one fails with "Error 40" ([thread](https://forums.developer.huawei.com/forumPortal/en/topic/0201202047517553128)).
- `config.json` requests no vibration permission; check vibration on the watch. A user in that thread got "Error 46" until each permission entry had `reason` and `usedScene`.

## Not verified

- Nothing has run on the real watch. Vibration, background timers and storage are unconfirmed.
- The `.hap` is unsigned; signing needs a certificate and a profile listing the watch's UID.
- The original `config.json` had a `distroFilter` for the round 466x466 screen; this one does not.
- A new day resets counters only when the app starts, not if it stays open past midnight.
