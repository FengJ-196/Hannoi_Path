# Workstream 4 — Ride review, privacy and booking recovery (v2, after review)

Owner: Mathias · Branch: `feature/booking-review-mathias` · Screens: 05, 06, 07, 07a, 08
Shared code: `assets/trip.js` (pickup note is optional, short notice on Review ride, demo vibration cue), `assets/trip.css` (one block marked "Flow 4").

Design rule for v2: the rider holds a cane in one hand (H1) and moves through the screen by swiping with TalkBack (H3). **Every swipe stop must be worth hearing.** Status is shown with an icon and said in the heading.

## Swipe stops per screen (TalkBack demo)

| Screen | Original | v2 | What the rider hears on arrival |
|---|---|---|---|
| 05 Trip sharing | 4 | 4 | "Trip sharing. heading" |
| 06 Review ride | 8 | 7 | "Review ride. heading" (+ "Pickup updated." after an edit) |
| 07 Finding a driver | 4 | 3 | "Finding a driver. heading. Taxi · Cổng Trần Đại Nghĩa" |
| 07a Ride not booked | 3 | 4 | "Ride not booked. heading. No driver is coming. Your choices are saved." |
| 08 Ride booked | 4 | 2 | "Ride booked. heading. Meet at Cổng Trần Đại Nghĩa · 220 m walk. The driver will call you." |

07a gains stops because it now offers the three exits from HTA 4 plan 2 (retry, revise, leave) instead of one.

## Answers to the review

**05 Trip sharing**
1. *Why show an unmodifiable note?* Removed. The standard arrival request is sent in every booking, so it is not shown.
2. *Why two tip blocks?* Both removed. The only hint is the switch's own description ("Private for this ride"), heard together with the switch.
3. *Why "Off" text on a toggle?* Removed. TalkBack already says "switch, off".
4. *Is it worth swiping through all this?* Now 4 stops: heading, two switches, Continue.
5. *Add a note for the driver.* Done as recommended: an **Add a note for the driver** switch. Turning it on opens a text box and moves focus into it, so the rider can type at once. Turning it off keeps the text but sends no note.

**06 Review ride**
1. *Better way to show editable fields?* No more "Edit" text. Each row is one button that reads "Pickup: Cổng Trần Đại Nghĩa · 220 m", with a chevron (›) showing it opens a screen, as in Android settings lists. TalkBack adds its own "double-tap to activate".
2. *Is Listen to summary worth it?* Removed. Swiping the five rows is the summary.
3. *Why "Sends one request…"?* Removed. Double booking is still prevented in code: after the first tap the button says "Sending…" and is disabled.

**07 Request pending** — Cancel request kept.
1–2. *Better status than "Request sent / Sent just now"?* A rotating spinner and the heading **Finding a driver**, with one line: service and pickup. The elapsed time is no longer shown; **Check status** says it out loud ("Still finding a driver. Waiting less than a minute. No need to send again.") for riders who cannot see the spinner.

**07a Ride not booked** — Change details kept.
*Status with an icon, less text:* a ✕ icon, the heading, and one line: "No driver is coming. Your choices are saved." Buttons shortened to **Try again / Change details / Cancel trip**.

**08 Booking confirmed**
1. *Which information is necessary?* Only where to go next: pickup point, walking distance, and that the driver will call. Driver name and plate were removed because Screen 11 gives them when the driver arrives. The sidewalk report was removed because walking guidance opens with it (09a).
2. *Is Listen to pickup details worth it?* Removed. The heading already reads the meeting point on arrival.
A ✓ icon shows success. Heading shortened to **Ride booked**.

## Notification in the demo (07 → 07a / 08)

- The outcome is heard before any speech: rising two-tone = booked, one low tone = not booked. The sound plays when the external demo button on 07 is pressed (browsers allow sound right after a click). The next screen opens 0.6 s later, so the sound never overlaps TalkBack speech.
- The laptop cannot vibrate, so the phone frame shakes and shows "Phone vibrates" (hidden from the screen reader, no shaking with reduced motion).
- Icons differ in shape (spinner, ✕, ✓) as well as colour, and the heading says the status in words.

Evidence: H1, H3, H4, H6 in [topic.md](../../Offical_Topic/topic.md); HTA Tasks 3 and 4; Lecture 11 slide 15 (feature prioritisation), slide 16 (where am I, where can I go), slide 27 (sound as feedback); professor's notes (colour coding, large elements, sounds and notifications).

## How to test

1. `index.html` → search **Rạp** → confirm → **Taxi** → **Cổng Trần Đại Nghĩa**.
2. **05:** TalkBack demo on. Swipe: 4 stops. Double-tap **Add a note for the driver**: the text box opens with focus. Type a note, **Continue**.
3. **06:** swipe the rows. Open **Pickup**, choose **Cổng Parabol**: back on Review ride you hear "Pickup updated." Open **Note**, change nothing, press **Back**: "No changes made."
4. **Book ride** twice quickly: one request only.
5. **07:** **Check status**, then **Cancel request** → Review ride "Request cancelled." Book again.
6. External button **Booking service reports failure**: low tone, frame shakes, ✕ screen. **Try again**.
7. **Driver accepts ride**: two-tone, frame shakes, ✓ screen. **Start walking guidance** opens the blocked-sidewalk screen (09a) as before.

Checked in Chromium at phone width: all steps above, no console errors, all buttons at least 44 px high.
