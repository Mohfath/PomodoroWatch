<p align="center"><img src="docs/logo.png" width="140" alt="PomodoroWatch logo: a tomato with clock hands"></p>

# PomodoroWatch

A Pomodoro focus timer for the **Huawei Watch GT 3** (466×466 round screen, HarmonyOS Lite Wearable), written in HML, CSS and JavaScript with DevEco Studio.

Start your working day with one tap, alternate between focus and rest, and end the day with a summary of what you got done. Everything stays on the watch.

> **Status: a reference project, not a usable Pomodoro timer.** The app installs and runs on a real Watch GT 3, but it cannot do what a Pomodoro timer must: keep counting and alert you while the screen is off. On the author's watch the app is closed after the screen turns off and its timers are lost. Read this repository for the lessons in it, not to get a timer. See [Why it does not work as a timer](#why-it-does-not-work-as-a-timer).

If you are fighting to get your own app onto a GT 3, jump to [Lessons learned](#lessons-learned).

## Screenshots

### The app, in the DevEco Previewer

| Rest | Paused |
|:---:|:---:|
| <img src="docs/screenshots/app-rest.png" width="260" alt="Rest screen: countdown, cycle count, Breathe Deeply, End Day and Skip"> | <img src="docs/screenshots/app-paused.png" width="260" alt="Paused screen: remaining time, Resume and End Day"> |

### Design mockups

These are the **design targets**, not screenshots of the app. The built screens differ in places.

| Start | Configure | Focus |
|:---:|:---:|:---:|
| <img src="docs/screenshots/design-start.png" width="220" alt="Design of the start screen"> | <img src="docs/screenshots/design-configure.png" width="220" alt="Design of the configure screen"> | <img src="docs/screenshots/design-focus.png" width="220" alt="Design of the focus screen"> |
| **Focus done** | **Rest over** (design not applied yet) | **Today summary** (design not applied yet) |
| <img src="docs/screenshots/design-focus-done.png" width="220" alt="Design of the focus done screen"> | <img src="docs/screenshots/design-rest-over.png" width="220" alt="Design of the rest over screen"> | <img src="docs/screenshots/design-summary.png" width="220" alt="Design of the today summary screen"> |

## Features

This is what the app was designed to do. Saving, timing while the screen is off and vibration did not work or were never confirmed on the watch.

- **Focus and rest cycles**, 25 and 5 minutes by default. Focus is adjustable from 5 to 90 minutes, rest from 1 to 30.
- **Cycle counter** for 4 intervals. It keeps counting after the fourth until you end the day.
- **Focus controls:** Stop, Pause and Skip.
- **Rest controls:** End Day and Skip. A rest cannot be paused.
- **No auto-advance:** when a phase ends, the app waits for your tap, with an optional extra 5 minutes.
- **Day summary:** focus time, completed and unfinished sessions, and rest time.
- **Saved on the watch:** settings and the day's counters. Counters reset when the app starts on a new day.
- **Accurate timing:** remaining time is calculated from the end timestamp, not by counting ticks.
- **Vibration** when a phase ends (not yet confirmed on a real watch).

## Project layout

| Path | Contents |
|---|---|
| `entry/src/main/js/default/common/timer.js` | Timer state machine (pure JavaScript) |
| `entry/src/main/js/default/common/digits.js` | Segments for the large countdown digits |
| `entry/src/main/js/default/pages/index/` | The screens (`index.hml`, `index.css`, `index.js`) |
| `test/` | Tests for the timer logic and digits |
| `tools/` | Scripts that draw the icons and logo, and `patch-hvigor.js` |
| `stitch_smartwatch_pomodoro_timer_ui.zip` | Original design and design notes |
| `SPEC.md`, `FINDINGS.md`, `HANDOVER.md` | Early spec, research, and current state |

## Build

You need DevEco Studio 3.1 (3.1.0.501 was used) with the Lite Wearable SDK, compile API 8. The app declares compatible API 6.

1. Clone the repository into a path **without spaces** (DevEco rejects them).
2. Open the folder in DevEco Studio and let it sync.
3. Run the build plug-in patch (see [why](#the-build-plug-in-breaks-signed-watch-builds)), then restart DevEco:

   ```
   node tools/patch-hvigor.js
   ```

4. Choose **Build > Build Hap(s)/APP(s) > Build Hap(s)**.

To try it without a watch, open **View > Tool Windows > Previewer**.

## Install on your watch

You need a Huawei developer account, the watch paired with Huawei Health on an Android phone, and DevEco Assistant on that phone.

1. In `entry/src/main/config.json`, change `bundleName` to your own.
2. In AppGallery Connect, create a debug certificate, an app with that bundle name, register your watch (DevEco Assistant shows its UDID), and create a debug profile.
3. Add the key store, certificate and profile to the signing settings in DevEco, then build. DevEco writes these settings into `build-profile.json5`: **do not commit that file afterwards.**
4. Copy `entry/build/default/outputs/default/entry-default-signed.hap` to the phone:

   ```
   adb push entry-default-signed.hap /sdcard/haps/pomodoro.hap
   ```

5. With Huawei Health running, open DevEco Assistant and choose **Apps > Install**.
6. Turn off USB debugging when you are done.

### Getting DevEco Assistant

HUAWEI DevEco Assistant is the Android app that sends a `.hap` to the watch. AppGallery did not offer it in our region. Huawei developer support explained that the GitCode download now asks for phone verification, and pointed to this GitHub mirror, which needs no sign-in:

**[HUAWEIDevEcoAssistant_v1.1.3.641.apk](https://github.com/megaacheyounes/deveco-studio-assistant/blob/main/HUAWEIDevEcoAssistant_v1.1.3.641.apk)**

The version we installed and used is identical to that file (4,105,930 bytes). SHA-256:

```
e1c878006673133fc903f4c020305ca4bb4cc27ac7a7bf1a75a38b0a0f52ec0d
```

The repository belongs to a third party, not to Huawei, and the APK's signing certificate matches neither Huawei AppGallery's nor Huawei Health's. Check the hash, and install it at your own risk. Other versions in that repository were not tried here.

## Why it does not work as a timer

A Pomodoro timer has to keep running, and alert you, while you are not looking at the watch. This app cannot.

- **What happened (v1.0.0, author's watch):** a while after the screen turns off, the app is closed and the running timer is gone.
- **No background work found:** the author found no way for a Lite Wearable app to keep running in the background or to schedule an alert while it is closed. This was not checked exhaustively.
- **Keeping the screen on only half helps:** on lite wearables, [`brightness.setKeepScreenOn`](https://github.com/openharmony/docs/blob/master/en/application-dev/reference/apis-basic-services-kit/js-apis-system-brightness.md) only stops the inactivity timeout. Covering the screen, or the end of the keep-on period, still turns it off. You would have to keep the watch lit for the whole focus session.
- **Saved state probably never saved:** the [storage documentation](https://github.com/openharmony/docs/blob/master/en/application-dev/reference/apis-arkdata/js-apis-system-storage.md) says a value on a lite wearable must be under 128 bytes. This app saves 212 to 230 bytes and ignores the error, so settings and the running timer were most likely never stored. This was not confirmed on the watch. A compact version of the saving code is in this repository, but it was never installed on the watch, so it is untested.
- **Not tried:** an Android companion app that sets the alert on the phone. It would probably need Huawei's Wear Engine service, which was not researched.

## Lessons learned

Found on a real Watch GT 3 unless a line says otherwise.

### Install errors

| Code | Meaning | What caused it here |
|---|---|---|
| 40 | Profile parse failed ("Invalid configuration file format") | The signed binary held only the signature, no app. Also: compatible SDK 8, or a missing `icon_small.png` |
| 34 | JavaScript to bytecode transform failed ("Internal error") | The JavaScript folder was not named `default` |
| 92 | Uninstall: no such app | Nothing of that name is on the watch |
| 10 | Internal error | Not seen here |

The names come from `appexecfwk_errors.h` in [OpenHarmony's lite bundle framework](https://github.com/openharmony/bundlemanager_bundle_framework_lite).

### Name the JavaScript folder `default`

The watch only accepted the app when its code was packaged under `assets/js/default`. In `config.json`:

- the ability's `srcPath` is `default`;
- the ability name and the `js` component name stay equal to each other (`.MainAbility` here), or the build fails.

After renaming the folder, delete `entry/build`, otherwise both folders end up in the package. A trivial test page, a clean build, a watch restart and minified or precompiled JavaScript did not fix error 34.

### The build plug-in breaks signed watch builds

`@ohos/hvigor-ohos-plugin` 2.4.2 has three problems with Lite Wearable packages. `tools/patch-hvigor.js` fixes them:

- signing writes onto its own input file and erases the app (error 40);
- signing and packaging are skipped when only the code changed, leaving an unsigned or old app in the `.hap`;
- the binary is not truncated when rebuilt, so old data stays at the end.

Run the patch again whenever `node_modules` is reinstalled. It was verified with command-line builds, not yet from the DevEco window.

### Checking and installing a package

- `entry-default-signed.hap` is a zip. Its `bin/entry-default.bin` holds the app. If that file is only about 7 KB, it is a signature without an app.
- Keep `icon_small.png` in the media resources.
- DevEco Assistant rejected a release build (`-p debuggable=false`) as "not one standard hap".
- The assistant's file list refreshes after you force-stop and reopen it.
- If it only offers **Connect** although Huawei Health shows the watch, force-stop it and reopen it with the phone unlocked.
- Error text can be hard to read in dark mode; `adb logcat` shows the assistant's error codes.
- DevEco's region had to be set to China: with the US region the SDK license was reported as not accepted.

### Building from the command line

Use DevEco's Node 16, set `JAVA_HOME` to DevEco's `jbr` folder (with its `bin` on `PATH`), and call `hvigor-simple.js` (`hvigor.js` failed):

```
node node_modules/@ohos/hvigor/bin/hvigor-simple.js --mode module -p product=default assembleHap --no-daemon
```

### The watch is not the Previewer

- Text set at 24px (in 30px-high boxes) did not show on the watch, although the Previewer showed it. 30px and 38px text showed, so this app now uses only those.
- A 200px circle drawn with `border-radius` had notches on the watch. It is now an image. Smaller rounded buttons look fine.
- Text above 38px did not render (Previewer), so the countdown digits are drawn from small bars.
- There is no `font-weight`. Bold is imitated by drawing text twice, 2px apart.
- Give text, rows and containers an explicit width and height.
- A large compiled page gave a black screen in the Previewer: about 46 KB worked and about 51 KB failed.
- Some string methods threw `TypeError: Expected a function` (Previewer).

## Tests

With a recent version of Node.js:

```
node --test
```

The tests cover the timer logic and digit segments, not the screens.

## Roadmap

The original plan (finish the Rest over and Today summary screens, confirm vibration and saved data) is not being pursued, because the app cannot do its main job. See [Status](#pomodorowatch).

## License

[MIT No Attribution (MIT-0)](LICENSE): use this code however you like, no credit required.
