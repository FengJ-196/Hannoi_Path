# Flow 1 review — Walking guidance and obstacle recovery

**Decision — Request changes before merge**  
**Reviewed** `feature/walking-cues-and-obstacles-quentin` at `a11c244` · Screens 09–10, including 09a–09c · 13 Dec 2026

Keep the step-by-step directions, manual pause and explicit arrival check. The detour preview now gives riders turns, landmarks, distance and a choice to remain paused. Resuming a manual pause preserved the current step on both the original route and the detour.

## Fix before merging

| ID | Finding | Expected behavior on retest |
|---|---|---|
| F1-01 | **09 · Conflicting turns.** On step 2 of the D8 walk, select **Approach next point**. The announcement says to turn right, then says “Turn left.” The HUST entrance route has the same issue. | Announce only the upcoming maneuver during approach. Give the immediate instruction when the rider reaches the turn. (FR-01–02, H7) |
| F1-02 | **09a · Back bypasses the blockage.** At the south edge of Hồ Tiền, press Back after the warning. Guidance again directs the rider onto the blocked path. | Pause as soon as the warning arrives. Back and Resume must preserve the blockage until the rider accepts a detour or the path is known to be usable. (FR-03, HTA 6) |
| F1-03 | **03, 09, 17 · Wrong starting point.** Walking directly to the cinema starts at its drop-off. Walking to the D8 entrance after a taxi ride starts at D9. | Choose guidance using both the current position and the journey stage. Test direct walking, pickup, gate relocation and drop-off separately. Explain when no route is available. (HTA 5, F3-06) |
| F1-04 | **09–09c · Report location changes.** Reporting directly from 09a identifies the south walkway. Choosing **Stay paused** first changes the report location to D8’s entrance. | Pass the current or blocked landmark to Flow 2 and preserve it through pause, editing and cancellation. (FR-11, HTA 10.2.1) |
| F1-05 | **Shared speech · Replay can be silent.** With the demo off, the shared speech function only updates a status region. Riders without a screen reader lose spoken feedback across flows. | Support voice guidance independently of practice mode. Verify that replay works without a screen reader and that native screen readers receive one announcement per action. (UR-04, UR-10) |
| F1-06 | **04, 09, 10 · Gate side changes.** Pickup selection says to meet outside. The 250 m HUST route ends inside. | Distinguish the two Trần Đại Nghĩa options by landmark and gate side. Use the same description in selection, walking guidance and the driver view. Keep unreported conditions marked unknown. (FR-04, HTA 1, 8) |

## Before the final demo

- **F1-07 · Replay and accessibility.** Restore an easy way to repeat the current cue. The demo reads the direction card as “Direction.” Include the turn and step number, separate labels from values and avoid interrupting speech when focus changes.
- **F1-08 · Recovery.** Simulate lost connectivity, uncertain position and no available detour. Keep guidance paused with a reason. Resume from the last reliable step only when directions are usable. (HTA 5 Plan 3, UR-09)
- **F1-09 · Arrival.** **Not there yet** returns to the final step, which still announces arrival. Offer a location recheck or the previous cue. Reserve driver notification for explicit landmark confirmation on 10.
- **F1-10 · Detour preview.** The listed D8 segments total 235 m before any return to the corner. Reconcile the 230 m estimate and shorten the preview for small screens.

**Integration** — Resolve conflicts in `assets/trip.js`, `assets/trip.css` and `operation.md`. Agree on D8 versus D10 for the shared demo and retest reporting with [Flow 2](02-destination-hieu.md) and gate relocation with [Flow 3](03-meeting-datpd.md).

**Test scope** — Chromium at mobile widths and the browser TalkBack simulation. Routes and movement were simulated. Native screen readers, physical alerts and participant testing remain pending.
