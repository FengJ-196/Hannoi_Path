# Workstream 4 — Ride review, privacy and booking recovery (v4)

Owner: Mathias · Branch: `feature/booking-review-mathias` · Screens: 05, 06, 07 (07a and 08 are pop-ups on 07)
Shared code: `assets/trip.js` (sound cues, privacy and note values, 07a/08 routes removed), `assets/trip.css` (block marked "Flow 4"), `README.md` (screen index).

Design rules: the rider holds a cane in one hand (H1) and moves with TalkBack swipes (H3). Every swipe stop must be worth hearing. Status is shown with an icon, said in the heading, and announced by a sound.

## Changes after the UI check report

| # | Report point | Change | Evidence |
|---|---|---|---|
| 1–2 | Note toggle style; "is this a settings page?" | Switches removed. A switch means the change applies at once (settings). Here the choice is applied with **Continue**, so it is a form: two **radio buttons** ("Keep my vision status private" / "Share it after a driver accepts") and a plain **Note for the driver (optional)** text box. Screen renamed **For the driver**. | Switches take effect immediately; checkboxes and radios wait for the form ([Open UI](https://open-ui.org/components/switch.attribute.explainer/), [American Express](https://designinternet-qaeusw1green.americanexpress.com/components/selection-controls/toggle-switch/usage)). |
| 3 | How do blind and low-vision riders know a row can be edited? | Low vision: a visible **Change** link on every row. TalkBack: "Pickup: Cổng Trần Đại Nghĩa · 220 m. Button. Double-tap to change". Two groups with space between: **Your trip** (destination, transport, pickup) and **For the driver** (vision status, note). Status messages ("updated", "no changes") removed. | GOV.UK "Check answers" pattern ([GOV.UK](https://design-system.service.gov.uk/patterns/check-answers)); Android custom click label "Double-tap to …" ([CVS Health](https://github.com/cvs-health/android-view-accessibility-techniques/blob/main/doc/dynamicbehaviors/AccessibilityActionLabels.md)). |
| 4 | Remove Check status | Removed. The vehicle is a small tag (🚕 Taxi), the place is the main card (Pickup · Cổng Trần Đại Nghĩa · 220 m walk). | Lecture 11 slide 15 (prioritise information). |
| 5 | How can blind users handle the notification? | Pop-up (Android dialog as a bottom sheet). Alert sound first, then focus on its title. It **never closes by itself**. It closes with a **Close** button or Android **Back** (Escape in the demo). After closing "Ride booked", Screen 07 itself shows *Ride booked* with **Start walking guidance**. | Auto-dismissed messages get cut off while TalkBack reads them ([Mozilla](https://bugzilla.mozilla.org/show_bug.cgi?id=2070870)); give an explicit dismiss option ([Mozilla Android guide](https://firefox-source-docs.mozilla.org/mobile/android/shared/android/accessibility_guide.html)). |
| 6 | Fix the failure state wording | A failed request is retried automatically and silently. Only after 5 minutes without a driver: **No driver available yet** — "Drivers near … are busy. Your request is kept." Buttons: **Keep searching**, Change details, Cancel trip. | H6 (neutral, not alarming wording); HTA 4 plan 2 (retry, revise or leave). |

**X2 / H4 conflict.** Every booking sends a neutral request: "Please call when you arrive and stop at the pickup point". The driver gets what he needs (X2) without the rider disclosing anything (H4). Vision status stays private by default and, if the rider chooses, is shared only **after** a driver accepts, so it cannot be a reason to refuse the ride.

## Sound and vibration

| Moment | Sound | Vibration | Why |
|---|---|---|---|
| Book ride (06) | short tick | short | confirms the request left |
| Waiting (07) | none | none | a repeating sound would mask traffic (H2) |
| Ride booked (pop-up) | two rising tones | two pulses | good news, recognised before speech |
| No driver available yet (pop-up) | two falling tones | one long | different shape, clear in street noise |
| Pop-up closed / request cancelled | soft click | none | confirms the return |
| Radio buttons, text box | none | none | TalkBack already announces them |

Every cue is under 0.5 s and ends before speech starts. Every outcome is also written and spoken (Lecture 11, slide 27). In the demo the vibration is shown by a short shake of the phone frame with a "Phone vibrates" tag.

## Swipe stops (TalkBack demo)

| Screen | Stops |
|---|---|
| 05 For the driver | heading, 2 radio buttons, note, Continue (5) |
| 06 Review ride | heading, 2 group headings, 5 rows, Book ride (9) |
| 07 Finding a driver | heading, vehicle, pickup, Cancel request (4) |
| Ride booked pop-up | heading with meeting point, Start walking guidance, Close (3) |
| No driver pop-up | heading with message, 3 buttons (4) |

## How to test

1. `index.html` → search **Rạp** → confirm → **Taxi** → **Cổng Trần Đại Nghĩa**.
2. **05:** TalkBack demo on. Swipe: "Keep my vision status private, radio, selected". Choose the second option, type a note, **Continue**.
3. **06:** swipe: each row ends with "Double-tap to change". Open **Pickup**, choose a gate: back on Review ride, no message, other choices kept. **Book ride**: tick and short shake.
4. **07:** external **No driver after 5 minutes**: falling tones, pop-up. Press **Escape** (Android Back): back to *Finding a driver*.
5. External **Driver accepts ride**: rising tones, pop-up. **Close**: Screen 07 now shows *Ride booked*. **Start walking guidance** → 09a. **Back** returns to *Ride booked*.

Checked in Chromium at phone width: all steps above, no console errors.
