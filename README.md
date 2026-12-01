# PomodoroWatch

A Pomodoro focus timer for the **Huawei Watch GT 3** (466×466 round screen, HarmonyOS Lite Wearable), written in HML, CSS and JavaScript with DevEco Studio.

Start your working day with one tap, alternate between focus and rest, and end the day with a summary of what you got done. Everything stays on the watch.

> **Status: work in progress.** The app runs in the DevEco Previewer. It has not been tried on a real watch yet.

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
| `entry/src/main/js/MainAbility/common/timer.js` | Timer state machine (pure JavaScript) |
| `entry/src/main/js/MainAbility/common/digits.js` | Segments for the large countdown digits |
| `entry/src/main/js/MainAbility/pages/index/` | The screens (`index.hml`, `index.css`, `index.js`) |
| `test/` | Tests for the timer logic and digits |
| `tools/` | Scripts that draw the icons |
| `stitch_smartwatch_pomodoro_timer_ui.zip` | Original design and design notes |
| `SPEC.md`, `FINDINGS.md`, `HANDOVER.md` | Early spec, research, and current state |

## Build and run

You need DevEco Studio 3.1 with the Lite Wearable SDK (API 8).

1. Clone the repository into a path **without spaces** (DevEco rejects them).
2. Open the folder in DevEco Studio.
3. Choose **Build > Build Hap(s)/APP(s) > Build Hap(s)**.
4. Open **View > Tool Windows > Previewer**.

The built package is unsigned. Installing it on a watch needs a Huawei developer account, a signing certificate, and a profile that lists the watch.

## Tests

With a recent version of Node.js:

```
node --test
```

The tests cover the timer logic and digit segments, not the screens.

## Lite Wearable notes

Things learned from the Previewer that may save you time (not checked on a real watch):

- Text larger than 38px did not render, so the countdown digits are drawn from small bars.
- There is no `font-weight`.
- Text, rows and containers need an explicit width and height.
- A large compiled page can give a black screen: about 46 KB worked and about 51 KB failed.

## Roadmap

- Finish the Rest over and Today summary screens.
- Sign the app and test it on a real Watch GT 3, including vibration, background timing and storage.

## License

[MIT No Attribution (MIT-0)](LICENSE): use this code however you like, no credit required.
