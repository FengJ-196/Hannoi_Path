# HanoiPath frontend

Open [HanoiPath](index.html) and use **Light**, **Dark** or **High contrast** in the demo toolbar to change only the phone preview. The page background, toolbar, presenter controls and external map stay light. New sessions without a saved preference start in high contrast. An explicit theme choice is remembered.

Open **Preferences** using the gear icon at the top right of the phone. High contrast uses black and navy panels, white borders and yellow actions. Switching it off restores the previous theme. Automatic voice guidance and vibration start on. Turning speech off keeps manual replay, screen reader announcements and the TalkBack demo available. Turning vibration off also stops the simulated phone shake. Appearance and feedback preferences persist when storage is available. **Share my vision status** is private by default, applies only to the current ride and is set before submission. Close with **Done** or Escape.

On Screen 01, type a place and tap the yellow **Search** button that appears below the field. You can also press **Search** on the phone keyboard or **Enter** on a desktop. Tap a result to choose your destination. The yellow microphone runs a simulated voice search and opens the results automatically. Tap it again to stop and edit the text. **D8, Main entrance** is a fixed shortcut to destination review. The demo does not save actual travel history.

In **Preferences → Search microphone position**, choose **Left-handed** (default) or **Right-handed** to put the microphone on that side of the destination field. The setting is remembered across trips when browser storage is available. Voice search stays first in screen-reader order.

## Preview visual barriers

In the external demo toolbar, select **Emulate vision deficiencies** to apply blur to the phone. Open the adjacent arrow to choose a visual effect. Changing an effect or adjusting its strength enables the preview. Press the eye button again to compare with the original view.

- **Blurred vision**, **Low contrast** and **Blur and low contrast** use the strength slider.
- **Tunnel vision** narrows the visible area as strength increases. **Central vision loss** enlarges the obscured area. Move the mouse over the phone to reposition either effect. Moving away or scrolling centers it on the visible part of the phone.
- **Color blindness** includes protanopia, deuteranopia, tritanopia and grayscale. These are fixed presets. The first three use the [Machado, Oliveira and Fernandes color matrices](https://rdrr.io/cran/palettecore/src/R/cvd.R) at full strength in linear RGB.

Try the same text in Light, Dark and High contrast. Compare the pickup distances, driver plate and walking directions. The map outside the phone and the presenter controls stay clear. The effect follows the demo in the current browser tab and is independent of the rider's disclosure setting. These approximations cannot reproduce an individual's vision or replace usability testing with low-vision riders.

## Run the journey tests

The [Playwright tests](tests/journeys.spec.js) start at D9 and operate the rider interface and presenter controls in a 390 × 844 browser viewport. They use local prototype files. No server, real calls or GPS are needed.

From the repository root with Node.js and npm installed, run the following in PowerShell. Windows uses Microsoft Edge by default.

```powershell
Set-Location Prototype/tests
npm.cmd ci
npm.cmd test
```

| Command in `Prototype/tests` | Journey |
|---|---|
| `npm.cmd run walk` | Check the two D8 camera examples and the lakeside detour. Verify that walking directly to the cinema starts at D9 and updates the phone preview alongside the overview. |
| `npm.cmd run ride` | Check both pickup walks, the driver-first check, the call and the ride to 87 Láng Hạ. Finish at drop-off and verify the return to search. |
| `npm.cmd test -- --headed` | Watch the demo destination buttons and both journeys in a visible browser. |
| `npx.cmd playwright show-report` | Inspect the latest HTML report, including step names and failure diagnostics. |

For macOS or Linux, use `npm` and `npx` without the `.cmd` suffix and run `npx playwright install chromium` after installing dependencies. The tests check the browser interface. Spoken audio and native screen-reader behavior still need a device check.

## Edit a screen

Pick the screen number from the demo and open the matching file below. Each file contains the screen heading, visible controls, and any screen-specific JavaScript. For example, change the button wording and layout for pickup selection in `screens/04-pickup.html`. Use its local script to change what happens after refreshing the options.

Open a screen directly to review it with sample trip data. To test real selections and editing from Review ride, start at `index.html` and follow the trip. On Screen 07, driver acceptance changes the page to **Ride booked** with **Start walking guidance**. Simulate five minutes without a driver to open Request time out and test Keep searching.

| Screen | Editable HTML |
|---|---|
| 01 | [Search](screens/01-search.html) includes the **No destination found** bottom sheet. Choose **Edit search** to correct the previous entry. |
| 02 | [Confirm destination](screens/02-destination.html) |
| 03 | [Choose how to go](screens/03-transport.html) |
| 04 | [Choose a pickup point](screens/04-pickup.html) |
| 06 | [Review ride](screens/06-review-ride.html) |
| 07 | [Finding a driver](screens/07-request-pending.html) |
| 07a | Request time out: pop-up on [Screen 07](screens/07-request-pending.html) |
| 08 | Ride booked state on [Screen 07](screens/07-request-pending.html) |
| 09 | [Walking directions and arrival confirmation](screens/09-walking.html) |
| 09a | Blockage notification on [Walking directions](screens/09-walking.html) |
| 11 | [Waiting for driver](screens/11-driver-arrived.html) |
| 11a | [Is this your driver?](screens/11a-driver-check.html) |
| 11b | [Pickup call](screens/11b-pickup-call.html) |
| 15 | [Ride status](screens/15-pickup-confirmed.html) · On the way, Drop-off reached |
| 18 | [Navigation complete](screens/18-trip-complete.html) for a direct walk |
| 19 | [Report obstacle](screens/19-report-obstacle.html) |

## Ride status demo

On 11, **Call driver** opens 11b. **End call** returns to waiting. Select **Driver confirms rider aboard** outside the phone to open 11a. The rider checks the booked name and plate. **No** returns to waiting with the same booking. **Yes** opens **On the way** on 15. **Replay ride details** reads the status, destination and entrance. The cinema estimates are simulated for the Trần Đại Nghĩa and Parabol routes.

Select **Driver ends ride at drop-off** outside the phone. The rider hears the destination and entrance. **Finish trip** clears the ride and returns directly to search.

## Report an obstacle

On a pickup or direct walk, choose **Report obstacle**. Check the current landmark, then type or use **Speak** to insert editable sample text. **Cancel** returns to the same step. **Submit report** shows a simulated receipt with a detour when available. **Return to guidance** restores the current direction. A full camera blockage still requires a detour to proceed. The prototype sends no report to a server.

## Camera demo on the D9 to D8 walk

From a fresh start, jump to **Screen 09 · Walking directions** or select **D8, Main entrance**, confirm the destination and choose **Walk**. In the external panel under **Simulate camera detection**, press either button to trigger the example immediately.

- **Mild obstacle · Space to pass** shows a box at the edge of the path. Continue on the original route or take the lakeside alternative.
- **Unavoidable obstacle · Path blocked** shows construction materials across the path. Choose the alternative to proceed. Dismissing the warning with Back or Escape keeps the original route blocked. The rider can replay the warning or end navigation.

The examples are scripted before the path splits. They do not access a camera, measure clearance or assess a real street.

## Shared code

### Off-campus walks

Choose **Rạp chiếu phim** on 01, search, select **Rạp Chiếu phim Quốc gia**, then choose **Walk**. Screen 09 shows the next segment inside the phone and the complete route beside it (below it on narrow screens). The blue dot represents simulated movement. The route line shortens when the presenter advances.

The six offline [walking routes](assets/hanoi-routes.js) use [OSRM pedestrian routing](https://routing.openstreetmap.de/) from D9. The first bend near the library is split into its own cue. The local [street layer](assets/hanoi-streets.js) uses [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/), zoom 13, tiles 6503–6505 / 3606–3607. Coordinates are metres east and south of D9. Map and routing data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. These demo routes stop near the mapped venues. Entrance access and sidewalk conditions have not been field-verified.

Screen 02 lists matches by estimated walking distance from the north side of the D7–D9 parking area at HUST. Try `rạp chiếu phim`, `rap chieu phim`, or `cinema`. The offline estimates use [OSRM pedestrian routes](https://routing.openstreetmap.de/routed-foot/table/v1/driving/105.844115,21.004209;105.8494092,21.0111297;105.8320759,21.0064535;105.8680193,20.9936444;105.8165021,21.0169956;105.857231,21.0233761;105.8426054,21.0039747;105.8555817,21.0244864?sources=0&annotations=distance,duration) with OpenStreetMap data. The targets in order are CGV Bà Triệu, BHD Star Phạm Ngọc Thạch, CGV Times City, the National Cinema Center, Hanoi Opera House, D8 and Hotel de l'Opera. Distances end near the mapped venues and exclude indoor walking.

- [Visual styles](assets/trip.css) control layout, typography, colors and spacing across rider screens. Scope a screen-only CSS change under its body selector, such as `body[data-screen="pickup"]`.
- [Trip state and navigation](assets/trip.js) contain screen routes, Back behavior, per-tab trip selections, review edits, shared actions and fictional test locations.
- [TalkBack simulation](talkback-demo.js) and its [styles](talkback-demo.css) handle gestures and the mode toolbar across screens.
- [Mock pickup lookup](pickup.js) lists four gates on Screen 04 by walking distance. Choose **Cổng Trần Đại Nghĩa** for the 250 m walk or **Cổng Parabol** for a 380 m walk with an optional 420 m courtyard route. These distances are simulated.

## Run locally

Open [index.html](index.html) directly, or serve the Prototype directory with a static web server. Screen 04 simulates location entirely in the browser. It needs no location permission, network lookup or API key.

The location fixture follows the browser position.coords shape (latitude, longitude and accuracy). Each mock destination contains primary.formattedAddress and navigationPoints with a display name, coordinates, travel modes and usages. The local fixture supplies candidates around one demo origin. [Browser Geolocation](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPosition/coords) · [Google SearchDestinations](https://developers.google.com/maps/documentation/geocoding/search-for-destinations)

## Share through GitHub

Publish index.html, screens/, assets/, pickup.js and both talkback-demo files together.

For a screen review, name the screen number in the issue or pull request, attach a before/after screenshot, then check the preceding and following screens in normal and TalkBack demo modes.
