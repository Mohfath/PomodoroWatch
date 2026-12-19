# Pomodoro Watch App: Spec (draft)

Target: Huawei Watch GT 3 (466×466 round AMOLED, Lite Wearable, DevEco Studio, HML/CSS/JS).
Design source: `stitch_smartwatch_pomodoro_timer_ui.zip` (8 screens + `DESIGN.md`, "Circadian Focus").
Status (2026-12-19): the app was built and installs on a real Watch GT 3, but it cannot work as a timer (the app is closed when the screen turns off). This file is the original plan, kept as history. See HANDOVER.md and README.md.

## Screens (from the design)
| # | Screen | Contents | Actions |
|---|--------|----------|---------|
| 1 | Main / Ready | Clock chip, "READY • 4 INTERVALS", big START (25 MIN) | START, CONFIGURE, End day |
| 2 | Configure | FOCUS minutes (−/+), REST minutes (−/+) | SAVE |
| 3 | Focus running | Ring progress, "FOCUS 2/4", mm:ss, "Flow state" | Stop, Pause, Skip |
| 4 | Paused | Dimmed ring, mm:ss, "FOCUS 2/4" | RESUME, End Day |
| 5 | Focus finished | "Focus done! Cycle N of 4" + vibration | START REST, +5 min, End day |
| 6 | Rest running | Same as 3 in green | Stop, Pause, Skip |
| 7 | Rest finished | "Rest over / Recharged" + vibration | START WORK, +5 min, End day |
| 8 | Today summary | Focus time (e.g. 3h 20m), Completed, Unfinished, Rest | DONE |

## Behaviour
- The user taps START to begin the day. There is no auto-start. This is my reading of the design, so please confirm.
- Cycle: focus, then rest, repeating up to N intervals (design shows 4). Default 25/5, both adjustable in Configure.
- A phase ending vibrates, shows its "finished" screen, and waits for the user to tap. It does not auto-advance.
- "+5 min" extends the next phase (meaning to be confirmed: snooze before starting, or extend the finished phase).
- "End day" opens the summary (screen 8) and then resets the day on DONE.
- Successful focus: a focus phase that ran to 0:00.
  - Completed counts it. Total focus time is the sum of full focus phases.
  - Unfinished counts a focus phase that was stopped early. It adds no focus time.
  - Skip on a focus phase counts as Unfinished.
- Rest time is the sum of rest minutes actually run.
- Settings and the day's counters persist on the watch (Lite Wearable storage). The day rolls over on a new date.

## Constraints
- Design rules: pure black background, orange for focus (`#FF8A3D`), green for rest (`#4ADE80`), minimum text size 22px, content inside a 400px safe circle.
- Timer accuracy: compute remaining time from the saved end timestamp, not by counting ticks, so it survives screen-off and background limits.

## Open items
1. Confirm background timers and vibration work on the GT3 (first spike).
2. Is the long break after the last interval needed? The design shows none.
3. "+5 min" semantics.
4. Install path: the user's Huawei developer account, or the `.hap` transfer.
5. The "working hours window" from the original brief is not in the design. Drop it, or add auto-reminders?

## Proposed build slices
1. Spike: a bare app with a timer, vibration, and persistence, run on the simulator and then the watch.
2. Timer state machine plus unit tests (pure JS, runnable in Node).
3. The 8 screens wired to the state machine.
4. Day stats and the summary screen.
5. Configure screen and persistence.
