# Workstream 4 — Ride review, privacy and booking recovery

Owner: Mathias · Branch: `feature/booking-review-mathias` · Screens: 05, 06, 07, 07a, 08
Shared code touched: `assets/trip.js` (review-edit return message, `driverSees` value), `assets/trip.css` (one block at the end, marked "Flow 4").

Evidence used: findings H1, H4, H5, H6, X2 and the driver observations in [topic.md](../../Offical_Topic/topic.md); HTA Tasks 3 and 4 and user flow S2B from Assignment 2; [Lecture 11](../../Slides/11.pdf); the professor's notes (colour coding, contrast, hidden requirements, large controls, sounds and notifications).

## Changes by screen

| Screen | Rider's difficulty before | Change | Requirement · Lecture 11 |
|---|---|---|---|
| **05 Trip sharing** | The switch said only "Off · Private". The rider could not hear what the driver would actually receive, so the choice to disclose was made blind. The state was shown by colour and knob position. | Intro line says vision status stays private unless turned on. The switch description says the consequence of each state. A **"The driver will receive:"** preview updates live with the switch. "On"/"Off" is written next to the switch. Button renamed **Continue to review**. | H4 (riders may avoid disclosing), X2 (drivers want to know), H6 (neutral wording, the rider decides), HTA 3.3 "review the driver-facing preview". Slide 10 (privacy is a mobile challenge), slide 16 (where can I go from here). Professor: no colour-only state. |
| **06 Review ride** | Each row started with "Edit…", so the rider heard the action before the value. The flow's "Driver sees" block was missing. After editing a detail, nothing told the rider the other choices were kept. A double-tap on **Book ride** could send two requests. Note buttons were 44 px and side by side. | Rows read value first: "Pickup: Cổng Trần Đại Nghĩa · 220 m walk. Edit". New **The driver will receive:** block, also read by **Listen to summary**. After an edit or cancel, a notice is focused with the heading: "Pickup saved. Your other choices are unchanged." / "Edit cancelled. Nothing changed." **Book ride** locks after the first activation and reads "Sending one request…". Note editor has full-width 52 px buttons and a help line. | HTA 4.2.2 and 4.3 (check driver-facing details, submit once), user flow S2B "Submit once". H1 (one finger, quick action). Slide 15 (prioritise information), slide 25 (do not require re-entry of data), professor: large elements. |
| **07 Ride not booked yet** | Only the pickup name was shown and **Check status** repeated a fixed sentence. The rider could not tell how long they had waited, whether to resend, or how to leave. | Heading is read with "You do not need to send it again." Request summary (service, pickup, destination, vision status). Elapsed time ("Sent 40 seconds ago"), also spoken by **Check status**. Says acceptance will be signalled by sound and vibration. New **Cancel request** returns to Review ride with all choices kept. | HTA 4.4 and Plan 0: "If pending, check the same request again before attempting another submission". Slide 16 (where am I / where can I go), slide 26 (let the user pause or leave without losing state). Professor: notifications. The title "Ride not booked yet" is kept on purpose: pending is not a confirmed ride (HTA 4, alternative outcome). |
| **07a Ride not booked** | "The service confirmed that this request did not create a ride" is system language. The only exit was Review. | Plain statement: no driver is coming, choices are saved. Three exits from Task 4 Plan 2: **Send the same request again**, **Change ride details** (Review ride with a notice), **Leave without booking**. | HTA 4 Plan 2 "retry, revise or leave". H6 (no blame, no pity). Slide 25 (do not require re-entry). |
| **08 Booking confirmed** | It said "Listen to the pickup landmark" but there was no button to listen. Driver and vehicle were missing although HTA 4 says confirmation includes them. Acceptance arrived silently. | Driver name, vehicle and plate. Meeting landmark, walking distance and any sidewalk report on the way ("Guidance starts with it"). Reminder of vision status. **Listen to pickup details** button. "The driver will call you on arrival." | HTA 4 product (driver and vehicle details), H5 (sidewalk reports), H8 + driver observation (driver calls first, gives plate). Slide 27 (provide sound for feedback, keep it usable without sound). Professor: sounds and notifications. |

## Notification design in the demo (07 → 07a / 08)

The demo runs in a browser on a laptop, so the notification is designed and shown inside the demo rather than left to a phone:

- **Sound tells the outcome before any speech.** Accepted = a rising two-tone. Not booked = one low tone. The sound plays when the reviewer presses the external demo button on 07, because browsers only allow sound right after a click. The next screen opens 0.6 s later, so the sound ends before TalkBack demo reads the new heading: no overlapping audio.
- **Vibration is shown on screen.** A laptop cannot vibrate, so the phone frame shakes briefly and a "Phone vibrates" tag appears in the status bar of 07a/08. It is hidden from the screen reader because it stands for hardware, not content. It does not shake when the system asks for reduced motion.
- **Speech comes from the heading.** On arrival, TalkBack demo reads the heading with its description, e.g. "Booking confirmed. heading. A driver accepted. The driver will call you on arrival."

Requirement: professor's notes (sounds, notifications), H2 (riders listen through the speaker while hearing traffic, so sounds must be short and distinct). Lecture 11 slide 27: provide sound for feedback, and the app stays usable without sound (every outcome is also spoken and written).

## How to test (about 5 minutes)

1. Open `index.html`. Search **Rạp**, confirm the destination, choose **Taxi**, choose **Cổng Trần Đại Nghĩa**.
2. **05:** turn on TalkBack demo. Swipe right to the switch and listen: you should hear the consequence before choosing. Double-tap: the switch says "on" and the preview box below now includes the vision line. Swipe once more to hear the preview.
3. **06:** swipe through the rows: the value comes before "Edit". Activate **Pickup**, choose **Cổng Parabol**. Back on Review ride, the heading is followed by "Pickup saved. Your other choices are unchanged." and vision status is still the one you chose. Activate **Vision status**, change it, then press **Back**: "Edit cancelled. Nothing changed."
4. Edit the pickup note, save, and check that the preview block shows the new note.
5. Activate **Book ride** twice quickly: only one request is sent.
6. **07:** wait 15 s, activate **Check status**: the elapsed time is spoken. Activate **Cancel request**: you return to Review ride with a notice and nothing lost.
7. Book again, use **Booking service reports failure** → **07a**. Try **Change ride details**, then book again and try **Send the same request again**.
8. On 07 use **Driver accepts ride** → **08**: listen for the two-tone sound, watch the phone frame shake with "Phone vibrates", check driver and plate, activate **Listen to pickup details**, then **Start walking guidance** (with Cổng Trần Đại Nghĩa it opens the blocked-sidewalk screen 09a, as before).

Checked: whole path in Chromium at 430 px and 360 px width, no console errors, no horizontal scrolling, every button in screens 05–08 at least 44 px high, TalkBack demo order and announcements on every screen, accepted and failed sounds, vibration cue, no speech overlapping the sound.

## Open question for reviewers

- Wording of the driver-facing vision line: is "Please call on arrival and stop at the pickup landmark" neutral enough (H6)?
