# Pomodoro App for Huawei Watch GT 3: Findings

Date: 2026-11-23

> Note (2026-12-19): these are the early findings, from before the app ran on the watch. The project is now a reference only: see HANDOVER.md and README.md.

## Goal
A Pomodoro timer app for the Huawei Watch GT 3.
- Enable it at the start of the working day.
- It reminds you to work in defined work windows and rest for defined rest times.
- At end of day it shows how many successful focus hours you had.

## Research findings
- **Platform:** The GT3 is a "Lite Wearable" device. Apps are built in DevEco Studio using HML, CSS and JavaScript.
  - [Huawei wearables get-started](https://developer.huawei.com/consumer/en/multidevice/wearables/get-started/)
  - [Lite Wearable QR code walkthrough](https://medium.com/huawei-developers/developing-qr-code-application-for-lite-wearable-devices-bebbd52f632c)
- **Official install route:** AppGallery, through the Huawei Health app on the phone.
  - [Managing apps on your Huawei watch](https://consumer.huawei.com/en/support/content/en-us15771217)
- **Sideloading (unverified):** Community guides say you can transfer a `.hap` file to the phone and then to the watch. I could not confirm this works on the GT3.
- **Not applicable:** The [XDA APK guide](https://forum.xda-developers.com/t/world-first-guide-to-install-apk-on-watch-3-series.4316911/post-85739215) is for the Watch 3 series. It says it does not work on the GT series.
- **Not checked:** Whether a Pomodoro app already exists in AppGallery for the GT3, and the current AppGallery submission rules.
- **Source quality:** Some sources are from 2021 and may be out of date.

## Assumptions
1. Standalone watch app, no phone companion.
2. Work and rest lengths and the working-hours window are set in a settings screen and persist on the watch (for example 25/5, with a long break after 4 cycles).
3. Reminders are vibration plus a screen alert when a timer ends. This depends on background execution on Lite Wearable, which needs testing first.
4. A "successful focus" is a full work window that ran to the end without being cancelled. Cancelled sessions do not count.
5. The end-of-day summary is a screen inside the app (possibly a notification) showing total focus hours. Nothing is sent anywhere.
6. For personal use on your own watch only, not published.

## Open questions
1. Do you have a Huawei developer account? Without one, I can give you a build to test on a simulator. Putting it on the real watch may need the account, or the unverified `.hap` transfer.
2. How should "enable at start of working hour" work? Do you tap Start yourself, or should it start automatically at a set time each day?

## Risks
- Background timers and vibration alerts are unconfirmed on the GT3. If they don't work, the app can only remind you while it's open on screen.
- On-device install is uncertain until tested.

## Next steps
1. Get answers to the open questions and corrections to the assumptions.
2. Write the spec.
3. Break the work into tasks.
4. Build a minimal timer and test background and vibration behaviour first.

## Update: GT3 sample app findings (from minkiapps/LiveScore-Wearable-Demo, module `gt3`)
- `config.json`: `deviceType: ["liteWearable"]`, `screenShape: circle`, `screenWindow: 466*466`, pages list, ability name `default`.
- JS stack: `onclick`, `if`/`elif`/`for` in HML, `$refs`, `@system.router`, `@system.app`, `@system.file`, `onInit/onShow/onDestroy`.
- The sample's CSS comment says font size only supports 30 and 38. Not verified, so check bigger sizes in the simulator.
- The sample's gt2 module comment says GT2 Pro apps get ~48KB RAM.
- Installing on a real watch needs a signed build: signing certificate + profile (`.p7b`) that lists the device UID (max 10). That needs the Huawei developer account.
- `@system.storage` is listed in the API index. `@system.vibrator` is NOT confirmed for lite wearables.
