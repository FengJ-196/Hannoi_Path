# Flow 2 review — Destination search, pickup selection and obstacle reporting

**Decision — Request revisions on main**  
**Reviewed** `feature/destination-obstacle-hieu` at `0ab662e` · Screens 01–04, 19, 19a, 19b and 21 · 13 Dec 2026

The branch and `main` shared the same commit. This review covers the changes since `af2b929`. Keep the inline voice entry, clearly labeled transport cards and destination confirmation with address and entrance. Editing transport preserved the rest of the booking.

## Fix before integrating the other flows

| ID | Finding | Expected behavior on retest |
|---|---|---|
| F2-01 | **09a → 19b · Wrong report location.** Report the bicycle-rack blockage on the D10 walk. The voice form replaces the supplied landmark with D9. | Preserve the location from Flow 1, read it back and allow correction. Remove the fixed D9 location from both reporting methods. (FR-11, HTA 10.2.1) |
| F2-02 | **19b, 21 · Hidden previous report.** Record a few words, press Back and reopen reporting. The empty-looking form can submit the old transcript. This also happens after success. | Start each new report with a clean draft. Discard canceled content, prevent duplicate submission from the receipt and retain content only while editing the same draft. (HTA 10 Plan 0) |
| F2-03 | **19b · Partial submission.** Press **Submit report** while recording. The receipt accepted the single word “Parked.” | Keep submission unavailable until recording stops and transcription finishes. Provide clear Stop and Record again actions. (HTA 10.2–10.4) |
| F2-04 | **19b · Transcript skipped.** After recording finishes, the TalkBack demo moves from Speak directly to Submit. | Announce completion, make the transcript reachable by swipe and allow replay or correction before sending. (UR-01, HTA 10.3) |
| F2-05 | **04 · Sidewalk uncertainty omitted.** The first gate says “Have obstruction.” The others give no condition. | Identify the nearest pickup, landmark and gate side. Summarize known obstructions and explicitly say “Sidewalk condition unknown” when reports are absent. (H5, FR-03–04, HTA 1.2) |
| F2-06 | **19–19b · Typed form unreachable.** All walking screens open voice reporting. The typed form and location picker require direct file access. | Let riders switch between speaking and typing from the same report, preserving the location and draft. (H6, FR-11) |
| F2-07 | **19b, 21 · Sharing unclear.** The voice path omits the sharing choice and the receipt only confirms success. | Preview the location, description and what will be shared. Keep association sharing off by default and offer explicit opt-in in both modes. Verify anonymity separately against test data. (X1, X1b, FR-12, S4) |
| F2-08 | **04 · JavaScript error on every visit.** The script attaches a click handler to the removed `confirm-pickup` button. | Remove the obsolete handler. Open pickup selection from a new ride and from Review ride without console errors. |

## Before the final demo

- **F2-09 · Submission recovery.** Simulate success, failure, offline-before-send and uncertain results. Offer Discard for unsent reports and check the existing submission before retrying an uncertain one. (HTA 10 Plan 4)
- **F2-10 · Destination entry.** Typing D10 during simulated speech gets overwritten by the cinema sample. Stop transcription on manual edits, announce completion and prevent searches using stale text.
- **F2-11 · Search and selection.** Offer both matches for “Opera,” preserve the query on no match and handle unaccented Vietnamese names. Make the destination card visibly selectable and identify the current transport when editing.
- **F2-12 · Location picker.** Announce when filtering returns no matches. After choosing a location, Back should leave the form without reopening the same screen.

**Integration** — Retest the [Flow 1](01-walking-quentin.md) handoff from active walking, blockage and pause. Check that cancel returns to the right state and a successful blockage report still offers the detour.

**Test scope** — Chromium at mobile widths and the browser TalkBack simulation. Speech input and submission were simulated. Native screen readers, microphone recognition, stored report data and participant testing remain unverified.
