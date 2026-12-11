# Workstream 4 — Ride review, privacy and booking recovery (v3)

Owner: Mathias · Branch: `feature/booking-review-mathias` · Screens: 05, 06, 07 (07a and 08 are now pop-ups on 07)
Shared code: `assets/trip.js` (sound cues, optional note, short notice on Review ride, routes for 07a/08 removed), `assets/trip.css` (blocks marked "Flow 4"), `README.md` (screen index).

Design rules: the rider holds a cane in one hand (H1) and moves with TalkBack swipes (H3). Every swipe stop must be worth hearing. Status is shown with an icon, said in the heading, and announced by a sound.

## v3 changes after the second review

**1. Results are pop-ups, not screens.** "Ride booked" and "Ride not booked" open as a bottom sheet over *Finding a driver* (07). Screens `07a-booking-failed.html` and `08-booking-confirmed.html` are deleted.
- *How does the rider know it is a notification?* An alert sound plays first (rising = booked, falling = not booked) with a vibration. 0.65 s later focus moves to the pop-up heading, which TalkBack reads with its one line: "Ride booked. Meet at Cổng Trần Đại Nghĩa · 220 m walk. The driver will call you."
- *How do they return?* The pop-up only contains its way out. Booked → **Start walking guidance**. Not booked → **Try again** (closes the pop-up with a short close sound and goes back to *Finding a driver*), **Change details** (Review ride) or **Cancel trip**. The screen behind is hidden from TalkBack and cannot be touched while the pop-up is open.
- The sheet sits at the bottom so the buttons are under the thumb (H1). Back from walking guidance shows the same pop-up again, without the sound.

**2. Toggles are understood from their text alone.** No line under a switch. TalkBack reads only the label and "on/off", so the label says what "on" does:
- **Tell the driver I am blind or low vision** (off by default, H4)
- **Add a note for the driver** (on opens a text box with focus in it)

## Sound and vibration design

| Moment | Sound | Vibration | Why it makes sense |
|---|---|---|---|
| **Book ride** pressed (06) | one short high tick | short | Confirms the request left, so the rider does not press again. |
| Waiting (07) | none | none | A repeating sound would mask traffic (H2). **Check status** tells the wait time on demand. |
| Ride booked (pop-up) | two rising tones | two pulses | Good news, heard before speech: this is a notification. |
| Ride not booked (pop-up) | two falling tones, longer | one long | Different shape, so the outcome is clear even in street noise. |
| Pop-up closed / request cancelled | one soft click | none | Confirms the return to the previous state. |
| Switches (05), editing (06) | none added | none | TalkBack already says "on/off" and the new screen. Extra sounds would be noise. |

Every cue is under 0.5 s and ends before speech starts. Every outcome is also written and spoken, so the app works with sound off (Lecture 11, slide 27). In the demo, the vibration is shown by a short shake of the phone frame with a "Phone vibrates" tag (hidden from the screen reader, no shaking with reduced motion).

## Swipe stops (TalkBack demo)

| | Original | v3 |
|---|---|---|
| 05 Trip sharing | 4 | 4 |
| 06 Review ride | 8 | 7 |
| 07 Finding a driver | 4 | 3 |
| Ride not booked | 3 (own screen) | 4 (pop-up) |
| Ride booked | 4 (own screen) | 2 (pop-up) |

## Answers to the first review (kept from v2)

- 05: no read-only note, no tip blocks, no "Off" text, optional note switch.
- 06: rows with a chevron instead of "Edit", no Listen to summary, no "Sends one request" line. Double-tap still cannot book twice.
- 07: spinner instead of "Sent just now". Cancel request kept.
- Results: icons ✓ / ✕, one line of text. Driver name and plate are given on Screen 11.

Evidence: H1, H2, H3, H4 in [topic.md](../../Offical_Topic/topic.md); HTA Tasks 3 and 4; Lecture 11 slides 15, 16, 27; professor's notes (colour coding, large elements, sounds and notifications).

## How to test

1. `index.html` → search **Rạp** → confirm → **Taxi** → **Cổng Trần Đại Nghĩa**.
2. **05:** TalkBack demo on. Swipe: each switch is understood from its name. Turn on **Add a note for the driver**, type, **Continue**.
3. **06:** **Book ride**: tick sound and a short shake.
4. **07:** external **Booking service reports failure**: falling tones, shake, pop-up. Listen: heading and line. **Try again**: soft click, back to *Finding a driver*.
5. External **Driver accepts ride**: rising tones, shake, pop-up. **Start walking guidance** → 09a. Press **Back**: the pop-up is still there.

Checked in Chromium at phone width: all steps above, no console errors.
