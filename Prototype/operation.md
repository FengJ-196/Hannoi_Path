## Flow worker

| ID | Workstream | Screens | What the rider must be able to do |
|---|---|---|---|
| 1 | Walking guidance | 09 | Walk from D9 to D8. Use the two external camera buttons to try a mild obstacle and an unavoidable obstacle. Test replay, continuing, detour and arrival. |
| 2 | Destination, transport and pickup | 01–04 | Search, choose transport and compare campus gates. Selecting a pickup opens Review ride. |
| 3 | Meeting, verification and ride completion | 11, 11a, 11b, 15 | Call the driver if needed, answer the driver check after the driver confirms, then finish at drop-off. |
| 4 | Booking and privacy | 06–07 | Check the three editable trip details. Set vision sharing in Preferences before booking. New trips start private. |

**Reporting.** On either walk, use **Report obstacle** to open 19. Try cancelling, then submitting an edited voice sample. Check the landmark in the receipt and the return to 09.

**Camera simulation.** Follow the [D9 to D8 walkthrough](README.md#camera-demo-on-the-d9-to-d8-walk). Simulate a partial obstruction and continue. Simulate a full blockage, dismiss with Escape and verify advancing is disabled. Take the alternative and finish at D8.

**Pickup handoff (1 + 3).** On 09, **Confirm pickup arrival** opens 11. Use **Simulate driver arrival** on 09 to try a driver who arrives first. After meeting, select **Driver confirms rider aboard** outside the phone on 11.

**Driver check.** On 11a, compare the name and full plate with the booking. Try **No, that’s not my driver** and verify that 11 shows the original booking. Repeat the driver confirmation to reopen 11a. Select **Yes, this is my driver** to start the simulated ride.

**Ride completion (3).** On 15, listen for **On the way**. Test **Replay ride details** and verify the original destination. Select **Driver ends ride at drop-off** outside the phone. **Finish trip** returns directly to 01 with a blank search field.

## Before editing

1. **Try the rider’s task.** Open the [demo](index.html) and follow your workstream from its entry point. Use **D8** for the short walk or **Rạp Chiếu phim Quốc gia** for the ride. Use the [screen index](README.md) to locate individual pages.
2. **Repeat it using gestures.** Turn on **TalkBack demo** and open **Gesture guide**. Explore by touch to hear an item, swipe right or left to move focus, and double-tap anywhere to activate the focused item. Pay attention to what you hear *before* making a choice. For a native screen-reader check, leave the browser simulation off.
3. **Identify the evidence behind your change.** Read the relevant findings in [the project topic](../Offical_Topic/topic.md), choose a principle from [Lecture 11 — Mobile interface design](../Slides/11.pdf), and check the [professor’s notes](../Offical_Topic/professor_notes.md) on color coding, contrast, large controls, hidden requirements, sounds, and notifications. Record the finding ID and slide number so you can explain your decision during the presentation.
4. **Create your branch.** Start from the team’s current main branch and use the naming pattern `feature/<feature>-<member_name>`. For example, if Linh owns walking cues, run `git switch -c feature/walking-cues-linh` from the repository root.

## Make the change

Edit the matching HTML file in [screens/](screens/). Put a screen-specific style in that file or scope it to its body selector in [assets/trip.css](assets/trip.css). For example, use `body[data-screen="pickup"]` for Screen 04. Change a shared style when the same behavior should apply across screens.

Keep a short review note with your change. Include the screen number, the rider’s difficulty, the requirement and lecture principle you used, and the result another teammate can test.

> **Example — Screen 04.** H5 says a short walk can still have a blocked sidewalk. Lecture 11, slide 15, asks designers to prioritize information for the mobile context. Group each gate’s distance and sidewalk condition into one selectable row. To check it, focus the nearest gate and listen: the sidewalk status should finish before the rider chooses whether to activate the row or swipe to the next gate.

## Check before handoff

- Run the normal path and one relevant alternative, such as a failed booking, blocked path, or rejected pickup. Start one screen before the change and continue one screen past it.
- Try the same decision in TalkBack demo mode. Verify that moving focus leaves the selection unchanged, activation performs the intended action, and the next state is understandable by listening.
- Check the layout at phone width. Inspect control size, text contrast, and warnings that rely on color. Replay a cue or trigger a notification and listen for overlapping speech.
- Tell the team which screens changed, how to reproduce the result, and anything that still needs testing on a phone.

### Pickup call demo

On 11, choose **Call driver** to open 11b. Mute and Speaker change the displayed state without using the microphone or placing a call.

If the driver already arrived during the walk, the driver agrees to come to the rider. Otherwise, the driver asks the rider to wait. Press **End call** to return to **Waiting for driver** on 11. The call leaves both checks outstanding.
