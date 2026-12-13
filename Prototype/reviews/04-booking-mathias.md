# Flow 4 review — Ride review, privacy and booking recovery

**Decision — Request changes before merge**  
**Reviewed** `feature/booking-review-mathias` at `62171dc` · Screens 05–07, including dialogs 07a and 08 · 13 Dec 2026

The private default, large radio controls and visible **Change** actions work well. Editing the pickup preserves other choices. Keep the persistent result dialogs and distinct sound cues.

## Fix before merging

| ID | Finding | Expected behavior on retest |
|---|---|---|
| F4-01 | **05–06 · Missing arrival request.** The default summary says “No note.” Lan cannot check what the driver will receive. | Show the standard request to say the driver's name and plate aloud. Preview it alongside any optional note. Omit vision status unless the rider opts in. (H4, H8, HTA 3) |
| F4-02 | **05 · Unconfirmed disclosure persists.** Select Share, enter a note, press Back and reselect the pickup. Both edits remain. | Back restores the previous choices. Only Continue or Save applies changes. (FR-09, HTA 3) |
| F4-03 | **07 · Booking outcome is unclear.** “No driver available yet” keeps the request active, but Change details allows booking again. Confirmed failure is missing. | Let riders check the same pending or uncertain request. Explain whether edits update or cancel it. After confirmed failure, offer retry, revision or exit. (HTA 4, UR-10) |
| F4-04 | **07 · Hidden Cancel request remains active.** In TalkBack demo, focus Cancel request, simulate driver acceptance and immediately double-tap. The app returns to Review ride. | Move interaction to the dialog immediately. A double-tap must never activate a control behind it. (UR-01) |

## Before the final demo

- **F4-05 · Review and confirmation.** Restore the destination address and pickup street or landmark. On acceptance, make the assigned driver, vehicle and full plate available to hear again. (FR-05, HTA 4)
- **F4-06 · Notifications.** Announce submission and each result once. Acceptance currently triggers duplicate speech in the simulator. Pressing Escape within 650 ms of opening a dialog causes a JavaScript error. Cancel delayed focus when closing.
- **F4-07 · Visual details.** Match the vehicle icon to the selected service and keep the distance and unit together at phone width.

**Integration** — Resolve conflicts in `assets/trip.js` and `assets/trip.css`. Preserve the obstacle-reporting fields on `main`.

**Test scope** — Chromium at mobile widths and the browser TalkBack simulation. Native TalkBack, VoiceOver, physical vibration and participant testing remain pending.
