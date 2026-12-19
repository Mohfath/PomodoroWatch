# Handover: Pomodoro app for Huawei Watch GT 3

Last updated 2026-12-19. **Read this first**, then `SPEC.md` and `FINDINGS.md` (both older, written before the app ran on the watch; where they disagree with this file, this file wins).

## Project status: reference only (2026-12-19)

**The project is closed as a reference.** The user concluded the app cannot work as a Pomodoro timer on the Watch GT 3: after the screen turns off the app is closed and its timers are lost. `README.md` ("Why it does not work as a timer") and the v1.0.0 release say so, and the GitHub repository description does too. No further work is planned. The README's lessons about building, signing and installing a Lite Wearable app are the useful part.

- v1.0.0 (2026-12-04, "working copy"): installs and runs on the real watch; the screens look as designed.
- Not working on the watch: timing while the screen is off, and saved state (probably, see below).
- Never confirmed: vibration.
- Not done: the Rest over and Today summary screens.
- Possible, never tried: a phone companion app that raises the alert (probably needs Huawei's Wear Engine; not researched). A store release looks blocked for API 6 (see "Done" below; unverified for the user's account and region).

## Timer fix (built 2026-12-05, never installed or tested; committed 2026-12-19)

This is in the repository as an untested attempt. It was not confirmed to help, and the README describes the app as not working. If anyone picks it up, the steps below are how to test it.

- Problem the user reported: after the screen turns off the app is recycled and timers are lost.
- Likely cause (from the OpenHarmony `@system.storage` docs, not confirmed on the watch): a lite wearable value must be under 128 bytes; the saved JSON was 212-230 bytes and errors were ignored.
- Changed: `timer.pack` / `timer.unpack` (58-83 bytes, key `pomodoro_v2`); screen kept on during focus and rest (`@system.brightness`, only stops the inactivity timeout); `ohos.permission.VIBRATE` in `config.json`.
- Checked: `node --test` passes; a throwaway script ran the page script with stand-in watch modules across restarts; builds succeed. Compiled page 47,276 bytes (45,979 worked on the watch): comments in `timer.js` were trimmed because they are copied into it. A black screen would mean the page is too large or an import failed.
- Reconnect the phone (USB debugging on). Packages are in `backup-before-save-fix/` (git-ignored), neither is on the phone yet: `adb push` `pomodoro-save-vibrate.hap` to `/sdcard/haps/` and install it; if the install fails (error 46 would point at the permission), install `pomodoro-save.hap`. `pomodoro-tomato.hap` on the phone is the rollback. The same folder holds the files from before the change and the phone install scripts (`cycle.py <name.hap>`, file in `/sdcard/haps`).
- User test: set focus to 30, Save, close, reopen (expect 30). Start a 5 minute focus, close, reopen after 2 minutes (about 3 left) and after 6 (Focus done). Leave a running focus untouched 2-3 minutes: does the screen stay lit? Does it vibrate at the end?
- If settings still reset, show the storage `fail` code on screen before guessing again.
- Update `README.md` only with what the watch test confirms. If the test passes, the "does not work" wording in the README and the repository description is out of date.

## Start here

1. This folder (the one holding this file) is the only working copy. Open it in DevEco and edit files here directly. DevEco rejects paths containing spaces.
2. The user confirmed on 2026-12-01 that DevEco builds from this folder. The Previewer has not been reported on since the move.
3. If the project is ever resumed (it is closed as a reference, see "Project status"), one screen at a time:
   - First: test the timer fix on the watch (see "Timer fix" above).
   - Check the Focus done buttons: START REST, +5 min, End day.
   - Rest screen is done. Compiled page was 45,891 bytes on 2026-12-01: free up room before adding screens.
   - Build Rest over, then Today summary (watch the page size limit below).

## How the user likes to work

- Ask before building when something is ambiguous. Keep changes small.
- They build in DevEco and send Previewer screenshots.
- Run it and show it works before saying done. Commit or push only when asked.
- **The repo is public** (`main` of https://github.com/Mohfath/PomodoroWatch): no personal details or secrets in files.

## Where everything is

| What | Path (relative to this folder) |
|---|---|
| App source | `entry/src/main/js/default/` (`common/`, `pages/index/`) |
| Design (screens + `DESIGN.md`) | `stitch_smartwatch_pomodoro_timer_ui.zip` (extract to a temp folder) |
| Tests (`node --test`) | `test/` (timer logic and digit segments only, not screens) |
| Icon and logo scripts | `tools/` (`logo.cjs` draws the tomato app icon) |
| Old screen versions (git-ignored) | `backup-*/` |
| Built package | `entry/build/default/outputs/default/entry-default-signed.hap` (binary in `bin/entry-default.bin`) |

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
- Compiled file: `entry/.preview/intermediates/res/debug/lite/assets/js/default/pages/index/index.js`.
- **JS errors** appear in `%LOCALAPPDATA%\Huawei\DevEcoStudio3.1\log\previewer.log` (see "Environment" before trusting what a Claude session reads there). A launch's errors are logged before its "launch finished" line; match them by process id.
- Some string methods threw `TypeError: Expected a function` (digit code uses numbers and arrays only).
- Text above 38px did not render. 24px, 30px and 38px work in the Previewer; the real watch is taken not to show 24px. No `font-weight`.
- Give text, rows and containers explicit width and height.
- No data binding in `class`; use elements with `if`. Bound inline `style` is untested.
- Do not name a local variable `now` in `index.js` (it hides `now()`).
- After adding an image, close the Previewer, run Build Hap(s), reopen.
- Ring: `<progress type="arc">` inside a `<stack>`; drawn last it does not block taps.
- To preview a screen, temporarily force `this.screen` in `refresh()`, then remove it.

## Seen on the real watch (2026-12-04)

- The app opens. The user reported the other pages look good; the Start screen did not: all its 24px text (each in a 30px box) was missing, 30px and 38px showed, and the 200px circle drawn with `border-radius` was notched.
- Fix: the circle is now `common/disc.png` and all text is 30px or 38px (user: START and CONFIGURE good). The 30px clock, READY row, End day and both `Cycle` lines are installed; the user has not reported on them.
- **Use only 30px and 38px text.** The watch is taken not to show 24px (inferred; those boxes were also 30px high).
- Previous Start screen files and old icons: `backup-entry-24px/` (git-ignored). Compiled page was 45,979 bytes.

## Environment

- DevEco Studio 3.1.0.501 in `C:\Program Files\Huawei\DevEco Studio`. Lite Wearable, FA model, JS, compile API 8, compatible API 6 (Huawei forum staff say the GT 3 stops at API 6; install at 6 reported success on 2026-12-04; 8 fails with error 40), bundle `hr.mvcteam.pomodorowatch` (user's choice on 2026-12-04; built with it the same day).
- Node 16.19.1 for DevEco in `%USERPROFILE%\nodejs`. SDK in `%LOCALAPPDATA%\Huawei\Sdk`.
- **Claude desktop redirects its own AppData writes** into `%LOCALAPPDATA%\Packages\Claude_*\LocalCache`. That is why DevEco found an empty SDK folder on 2026-12-01; the user copied the SDK to the real folder. A Claude session may therefore see old Previewer logs or SDK files that DevEco does not use: check file times, or ask for the error text.
- Previewer not run since the JS folder was renamed to `default`.
- DevEco region must be CN (US gave "SDK license agreement is not accepted").
- **Stale `.hap` / unsigned app:** fixed by `tools/patch-hvigor.js`, see "Watch build patches". Without it, watch builds are not trustworthy.

## Watch testing

### Error 34, solved 2026-12-04

- **Cause: the JS folder name.** The GT 3 only installs an app whose code is packaged under `assets/js/default`. The project used `assets/js/MainAbility`.
- **Fix:** folder `entry/src/main/js/default/`; in `config.json` `abilities[0].srcPath` is `default`, while the ability name and `js[0].name` stay `.MainAbility` (they must match each other or the build fails). Do not rename the folder back.
- After renaming a JS folder, remove `entry/build` first: old intermediates put both folders in the package.
- Ruled out before finding it (all failed): trivial page, clean build, watch restart, uninstall by package name (92: no leftover), minified JS, JS bytecode (`.bc`).
- Codes ([source](https://github.com/openharmony/bundlemanager_bundle_framework_lite), `appexecfwk_errors.h`): 10 internal, 34 JS-to-bytecode transform failed, 40 profile parse failed, 92 uninstall: no such app.
- Other results: compatible SDK 8 gives 40; removing `icon_small.png` gives 40 (keep it); a release build (`-p debuggable=false`) is rejected by DevEco Assistant as "not one standard hap".

### Build and install

- DevEco, or from Git Bash with `JAVA_HOME` set to DevEco's `jbr` (and its `bin` on `PATH`): `"$USERPROFILE/nodejs/node.exe" node_modules/@ohos/hvigor/bin/hvigor-simple.js --mode module -p product=default assembleHap --no-daemon` (`hvigor.js` fails).
- No manual cache reset or Clean is needed once the plugin is patched (see "Watch build patches").
- Check the signed `.hap`: `bin/entry-default.bin` ends with exactly one signature (about 6.7 KB), all JS under `assets/js/default`. Working build: bin 337,393 bytes, `index.js` 45,771.
- `adb push` it to `/sdcard/haps/<name>.hap`; force-stop and reopen DevEco Assistant so the list refreshes; Apps > Install. Installing over the same version works. Wrap `adb` in `timeout`.

### Earlier: error 40 (fixed by the signing patch)

### Done

- HUAWEI DevEco Assistant 1.1.3.641 installed on the user's Android phone over USB. AppGallery did not offer it in their region; mirror link and SHA-256 are in `README.md`. Its signature verifies, but its certificate matches neither Huawei AppGallery's nor Huawei Health's.
- The assistant shows the watch (GT 3) and its UDID.
- AppGallery Connect: debug certificate (valid to 2027-12-04), app ID `hr.mvcteam.pomodorowatch` (app "Pomodoro Watch", project "PomodoroWatch"), watch registered as "Sports watch", debug profile (valid to 2027-12-04). The profile matched the certificate, bundle name and watch.
- Key store, certificate, profile and UDID are kept outside this folder.
- Signing configured in DevEco; build succeeded; the file reached the watch.

### Error 40 details

Install fails: "40. Invalid configuration file format." (white text on a white dialog in phone dark mode; read it with `adb shell uiautomator dump`, or the assistant's logcat).

**Cause:** the signed `entry-default.bin` is only 6,716 bytes: signature and profile, no app. The older unsigned package on the phone is about 331 KB. A good bin starts with byte `be`, a 4-byte name length, then the bundle name. DevEco's task `node_modules/@ohos/hvigor-ohos-plugin/src/tasks/legacy-tasks/legacy-sign-lite-bin.js` uses the same path as signing input and output. Reproduced with a throwaway key: signing onto the same file erased the content; signing to a separate file kept it (neither test run completed signing).

### Watch build patches

- Run `node tools/patch-hvigor.js` after anything reinstalls `node_modules` (git-ignored; a DevEco sync may do it). It is safe to run again, keeps `.orig` copies, and changes nothing if the plugin code differs from 2.4.2. **Restart DevEco after patching.**
- It fixes three plugin bugs: signing onto the input file erases the app (error 40); signing and packaging are skipped when only code changed (unsigned or old app in the `.hap`); the bin is not truncated when regenerated (old tail and signature stay).
- Verified 2026-12-04 from the command line: builds with no change, after a page edit, after reverting it and with `entry/build` removed each produced a fresh, once-signed package; the last one's install reported success. **Not yet verified from the DevEco window.**
- `.hvigor/cache/task-cache.json` (and any `.bak`) holds the encrypted key password: do not print it.

### Notes

- **Do not commit `build-profile.json5`:** it now holds local signing details. DevEco also reordered keys in `package.json` and `entry/package.json` (no value changes seen) and added an empty `devDependencies` to `entry/package-lock.json`: leave all three uncommitted.
- If the assistant offers only **Connect** although Huawei Health shows the watch: its log said "User unauthorized in wear engine". Force-stopping it and reopening with the phone unlocked fixed it.
- Huawei forum staff: the GT 3 stops at API 6, and a higher one fails with "Error 40" ([thread](https://forums.developer.huawei.com/forumPortal/en/topic/0201202047517553128)). Compatible is already 6.
- `config.json` now requests `ohos.permission.VIBRATE` with `reason` and `usedScene` (a user in that thread got "Error 46" until each entry had both); not installed, so not checked on the watch.
- A sibling folder `PomodoroWatch-variants` is a throwaway build copy with local signing details; safe to delete. On the phone, `/sdcard/haps` holds only `pomodoro-tomato.hap` (the v1.0.0 build); the other test files were deleted on 2026-12-04.
- Remind the user to turn off USB debugging on the phone.

## Not verified

- The app opens and the user reported the pages look good. Timers are lost when the screen turns off (reported by the user, 2026-12-04/05). Why saved state did not survive is unconfirmed: the likely cause is the 128-byte storage limit. Vibration is unconfirmed.
- The original `config.json` had a `distroFilter` for the round 466x466 screen; this one does not.
- A new day resets counters only when the app starts, not if it stays open past midnight.
