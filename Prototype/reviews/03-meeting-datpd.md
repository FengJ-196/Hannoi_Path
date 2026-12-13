# Flow 3 review — Meeting the driver, verification and ride completion

**Decision — Request changes before merge**  
**Reviewed** `feature/meeting-verification-datpd` at `63f622f` · Screens 11–18, including 11a and 13a · 13 Dec 2026

Keep the spoken arrival details, large plate display and replay action. The gate dialogue now identifies who is inside, who is outside and who moves. Checking ride status correctly leaves the ride in progress.

## Fix before merging

| ID | Finding | Expected behavior on retest |
|---|---|---|
| F3-01 | **13–15 · Wrong vehicle confirmed.** Simulate plate 30A 245 89 against booked plate 30A 245 18. Select **Name and plate match**, then **Driver confirms passenger**. The app says “Safe to board.” | Allow an independent rider judgment and record a false match as a test error. Only confirm pickup when both checks refer to the same booked vehicle and passenger. (FR-06, HTA 9, S3) |
| F3-02 | **13a–14 · Rejection undone on screen.** After the driver reports a mismatch, press Back and **Check status**. The app says the rider’s check is complete even though it cleared both checks. | Keep pickup unconfirmed. Back should return to a valid recheck or recovery step. (HTA 9.4, UR-10) |
| F3-03 | **11, 14 · Privacy label visible to driver.** The default driver view says “Vision status private.” | Omit the entire field by default. Show only information the rider approved for this ride. (H4, FR-09, S2) |
| F3-04 | **11a–12 · Gate changes without agreement.** Simulating a blocked gate immediately updates both parties’ pickup. | Announce the proposed gate, walking distance and sidewalk information. Allow refusal or a call. Update both views only after agreement. (H6, HTA 8 Plan 3) |
| F3-05 | **06–11 · Removed note reappears.** Clear the pickup note on Review ride. The driver still receives the default request. | Use the same approved text in both views. Coordinate with Flow 4 to show the standard arrival request separately from the optional note. (HTA 3, 8.1) |
| F3-06 | **12 → 09b · Wrong walking origin.** Switch from Cổng Parabol to Cổng Trần Đại Nghĩa. The detour starts at D9. | With Flow 1, route from the current waiting spot. If no route is known, explain the uncertainty and offer a call. (FR-01–03) |

## Before the final demo

- **F3-07 · Calls and meeting changes.** Offer Answer, Decline and retry. After an unresolved follow-up call, Back must not reopen a connected call. Distinguish the previous spot from a new proposal and flag known obstructions near the gate sign.
- **F3-08 · Verification.** Make “Do not board yet” visible on 14. Offer a recheck when unsure. On 15, say “Both identity checks matched.” Test both confirmation orders and full plate pronunciation.
- **F3-09 · Trip completion.** Distinguish finishing at drop-off from reaching the entrance. Browser Back restored the completed trip after restart. Remove the “No trip history saved” claim until verified.

**Integration** — Resolve conflicts in `assets/trip.js` and `assets/trip.css` while preserving obstacle reporting on `main`. Reconcile duplicate vibration helpers and status styles with Flow 4.

**Test scope** — Chromium at mobile widths, browser TalkBack simulation, taxi and motorbike scenarios. Native TalkBack, VoiceOver, physical vibration and participant testing remain pending.
