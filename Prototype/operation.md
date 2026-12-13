## Flow worker

| ID | Workstream | Screens | What the rider must be able to do |
|---|---|---|---|
| 1 | Walking cues and obstacle recovery | 09 | Walk from D9 to D8 using landmark cues. Replay or pause a cue, assess a blockage, open reporting, choose a detour or stay paused, and confirm arrival. Reuse guidance for walking to a pickup. |
| 2 | Destination search, transport, pickup selection, and obstacle reporting | 01–04, 19 | Search by typing or by the voice sample. Try an unknown name. Edit search, Escape or Back closes the notification and selects the previous text. Correct the name, confirm the destination and choose transport. For a ride, compare gate landmarks, distances, and sidewalk conditions. On 19, check the current landmark, type or dictate what is blocking the path, then submit or cancel. |
| 3 | Meeting, verification, and ride completion | 11, 11a, 15, 18 | Hear arrival details and verify the driver directly or call to agree where to meet. Wait for the driver’s passenger check and recover from a mismatch. Finish at drop-off. |
| 4 | Ride review, privacy, and booking recovery | 05–07 | Keep vision status private by default. Review what the driver receives, edit a detail without losing other choices, and submit one request. Use the controls on 07 to simulate acceptance or a pending request. Start walking after acceptance or keep searching while pending. |

**Reporting handoff (1 + 2).** Walk from D9 to D8. On 09, use **Report obstacle** and submit a voice or typed report at the current landmark. **Report received** opens over the map. **Use alternative path** starts the detour if available. **Stay paused**, Escape or Back keeps guidance stopped. Repeat the warning, choose the detour later or end navigation.

**Try a detour later.** On a new D8 walk, select **Volunteer reports blocked path**. For a pickup, choose **Cổng Parabol** and start walking to receive the same type of alert. The advance alert offers **Use alternative path** and **Continue on current route**. Choose the current route or dismiss the alert with Escape or Back to keep walking from the same step. Use **Reached next point** to advance toward the reported spot. The rider can still select **Use alternative path** on 09. At the spot, guidance pauses. Choose the detour immediately or select **Stay paused** and then **Use alternative path**. Check that the first cue leads back toward the detour and the destination or pickup stays the same.

**Pickup handoff (1 + 3).** On 09, **Confirm pickup arrival** opens 11. Choose **Simulate driver arrival** on 09 for a driver who arrives first, or on 11 after the rider reaches the gate. On 11, choose **Name and plate match** only after checking both details. The presenter then confirms or rejects the passenger details on 11. **Cancel ride** needs a second confirmation and returns to search.

**Wrong vehicle.** On 11, choose **Wrong vehicle**. Both checks reset and the booking stays active. Choose **Call booked driver** or **Check another vehicle** to continue with this booking. For a replacement, select **Cancel and rebook**, then **Yes, cancel and review**. On 06, check the destination, pickup, transport and note. Vision sharing starts off again. Only **Book ride** submits the request. Simulate acceptance on 07. At the same gate, **View pickup status** returns directly to 11 for a fresh verification. If the pickup changed, use walking guidance.

**Ride completion (3).** Both checks must match to reach **Pickup confirmed** on 15. After simulated boarding, select **Driver starts ride** outside the phone. Listen for **On the way**. Test **Replay ride details** and verify the original destination. Select **Driver ends ride at drop-off** and check that the rider hears **Drop-off reached** on the same screen. Choose **Finish trip** to reach 18. **Search for another place** returns to 01.

## Before editing

1. **Try the rider’s task.** Open the [demo](index.html) and follow your workstream from its entry point. Use **D8** for the short walk or **Rạp Chiếu phim Quốc gia** for the ride. Use the [screen index](README.md) to locate individual pages.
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

### Pickup call demo

On 11, choose **Call driver** or use **Driver calls rider** in the presenter controls. On 11a, answer or decline an incoming call. Before driver arrival a call returns to the waiting state. Mute and Speaker change the displayed state without using the microphone or placing a call.

After driver arrival, the driver agrees to come to the rider at the booked landmark. Press **End call** to return to **Driver coming to you** on 11. Both identity checks still apply. Calling during verification preserves the pending check.
