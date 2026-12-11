## Flow worker

| ID | Workstream | Screens | What the rider must be able to do |
|---|---|---|---|
| 1 | Walking cues and obstacle recovery | 09, 09a–09c, 10 | Walk from D9 to D10 using landmark cues. Replay or pause a cue, assess a blockage, open reporting, choose a detour or stay paused, and confirm arrival. Reuse guidance for walking to a pickup or from drop-off to an entrance. |
| 2 | Destination search, transport, pickup selection, and obstacle reporting | 01, 01b, 02–04, 19, 19a, 19b, 21 | Search by typing or by the voice sample. Recover from no match, confirm the destination, and choose transport. For a ride, compare gate landmarks, distances, and sidewalk conditions. When reporting an obstacle, use the blind path (19b) to set the blocking level at the current location, or the low-vision form (19, with 19a for choosing a place) to set the place, obstruction and details, then send and hear the result. |
| 3 | Meeting, verification, and ride completion | 11, 11a, 12, 13, 13a, 14–18 | Hear the arrival details, call the driver, and agree where to meet. Verify the driver and vehicle, wait for the driver’s passenger check, and recover from a mismatch. At drop-off, finish the trip or walk to the entrance. |
| 4 | Ride review, privacy, and booking recovery | 05–08, 07a | Keep vision status private by default. Review what the driver receives, edit a detail without losing other choices, and submit one request. Check a pending request, continue after acceptance, or return to review after failure. Use the external controls on 07 to simulate acceptance or failure. |

**Reporting handoff (1 + 2).** Test the D9 → D10 walk together. Workstream 1 opens **Report obstacle** at the bicycle rack (09a). Workstream 2 owns the reporting screens and the receipt (19, 19a, 19b, 21). Check both exits: **Back** returns to the blockage; after sending, **Choose alternative route** opens Workstream 1’s detour (09b). Accept it and continue to D10.

**Drop-off handoff (3 + 1).** Workstream 3 owns the **Walk to entrance** choice on 17. Workstream 1 owns the walking cues on 09 and arrival confirmation on 10. Test that handoff with the same destination selected at booking.

## Before editing

1. **Try the rider’s task.** Open the [demo](index.html) and follow your workstream from its entry point. Use **D10** for the short walk or **Rạp Chiếu phim Quốc gia** for the ride. Use the [screen index](README.md) to locate individual pages.
2. **Repeat it using gestures.** Turn on **TalkBack demo** and open **Gesture guide**. Explore by touch to hear an item, swipe right or left to move focus, and double-tap anywhere to activate the focused item. Pay attention to what you hear *before* making a choice. For a native screen-reader check, leave the browser simulation off.
3. **Identify the evidence behind your change.** Read the relevant findings in [the project topic](../Offical_Topic/topic.md), choose a principle from [Lecture 11 — Mobile interface design](../Slides/11.pdf), and check the [professor’s notes](../Offical_Topic/professor_notes.md) on color coding, contrast, large controls, hidden requirements, sounds, and notifications. Record the finding ID and slide number so you can explain your decision during the presentation.
4. **Create your branch.** Start from the team’s current main branch and use the naming pattern `feature/<feature>-<member_name>`. For example, if Linh owns walking cues, run `git switch -c feature/walking-cues-linh` from the repository root.

## Make the change

Edit the matching HTML file in [screens/](screens/). Put a screen-specific style in that file or scope it to its body selector in [assets/trip.css](assets/trip.css). For example, use `body[data-screen="pickup"]` for Screen 04. Change a shared style when the same behavior should apply across screens.

Keep a short review note with your change. Include the screen number, the rider’s difficulty, the requirement and lecture principle you used, and the result another teammate can test.

> **Example — Screen 04.** H5 says a short walk can still have a blocked sidewalk. Lecture 11, slide 15, asks designers to prioritize information for the mobile context. Group each gate’s distance and sidewalk report into one selectable row. To check it, focus the nearest gate and listen: the warning should finish before the rider chooses whether to activate the row or swipe to the next gate.

## Check before handoff

- Run the normal path and one relevant alternative, such as a failed booking, blocked path, or rejected pickup. Start one screen before the change and continue one screen past it.
- Try the same decision in TalkBack demo mode. Verify that moving focus leaves the selection unchanged, activation performs the intended action, and the next state is understandable by listening.
- Check the layout at phone width. Inspect control size, text contrast, and warnings that rely on color. Replay a cue or trigger a notification and listen for overlapping speech.
- Tell the team which screens changed, how to reproduce the result, and anything that still needs testing on a phone.
