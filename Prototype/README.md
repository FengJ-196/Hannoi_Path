# HanoiPath frontend

Open [HanoiPath](index.html) and use **Light**, **Dark** or **High contrast** in the demo toolbar to change only the phone preview. The page background, toolbar, presenter controls and external map stay light. The phone follows your device appearance until you choose a theme.

Open **Preferences** using the sliders button at the top right of the phone. High contrast uses black, white and yellow. Switching it off restores the previous theme. Automatic voice guidance and vibration start on. Turning speech off keeps manual replay, screen reader announcements and the TalkBack demo available. Turning vibration off also stops the simulated phone shake. Preferences apply immediately and persist across pages when browser storage is available. Close with **Done** or Escape.

Screen 01 shows **D8, Main entrance** as a single example of a recent destination. This shortcut opens destination review. The demo does not save actual travel history.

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
| `npm.cmd run walk` | Check the D8 detour, simulated dictation, typed reports and cancellation. Verify that walking directly to the cinema starts at D9 and updates the phone preview alongside the overview. |
| `npm.cmd run ride` | Check both pickup walks, mutual verification and the three ride states on 15. Finish at 87 Láng Hạ. |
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
| 05 | [For the driver](screens/05-trip-sharing.html) |
| 06 | [Review ride](screens/06-review-ride.html) |
| 07 | [Finding a driver](screens/07-request-pending.html) |
| 07a | Request time out: pop-up on [Screen 07](screens/07-request-pending.html) |
| 08 | Ride booked state on [Screen 07](screens/07-request-pending.html) |
| 09 | [Walking directions and arrival confirmation](screens/09-walking.html) |
| 09a | Blockage notification on [Walking directions](screens/09-walking.html) |
| 11 | [Waiting for driver / Driver has arrived](screens/11-driver-arrived.html) |
| 11a | [Pickup call](screens/11a-pickup-call.html) |
| 15 | [Ride status](screens/15-pickup-confirmed.html) · Pickup confirmed, On the way, Drop-off reached |
| 18 | [Trip complete](screens/18-trip-complete.html) |
| 19 | [Report obstacle](screens/19-report-obstacle.html) |

## Ride status demo

Screen 15 opens after both identity checks match. For a standalone preview, it starts with a sample verified booking. Use **Driver starts ride** outside the phone after simulated boarding, then **Driver ends ride at drop-off**. Both events update the rider's status on 15. Before drop-off, **Replay ride details** reads the status, destination, entrance, driver and vehicle. The cinema estimates are simulated for the Trần Đại Nghĩa and Parabol routes.

At drop-off, the rider hears the destination and entrance. **Finish trip** opens 18 directly.

## Obstacle reporting

Screen 19 uses the current simulated landmark. Speak inserts a sample into the editable description. The report text stays in the form and is discarded when the rider leaves. Submission is simulated locally. Association sharing stays off, so the optional opt-in from Task 10 and FR-12 is outside this demo.

## Shared code

### Off-campus walks

Choose **Rạp chiếu phim** on 01, search, select **Rạp Chiếu phim Quốc gia**, then choose **Walk**. Screen 09 shows the next segment inside the phone and the complete route beside it (below it on narrow screens). The blue dot represents simulated movement. The route line shortens when the presenter advances.

The six offline [walking routes](assets/hanoi-routes.js) use [OSRM pedestrian routing](https://routing.openstreetmap.de/) from D9. The first bend near the library is split into its own cue. The local [street layer](assets/hanoi-streets.js) uses [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/), zoom 13, tiles 6503–6505 / 3606–3607. Coordinates are metres east and south of D9. Map and routing data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. These demo routes stop near the mapped venues. Entrance access and sidewalk conditions have not been field-verified.

Screen 02 lists matches by estimated walking distance from the north side of the D7–D9 parking area at HUST. Try `rạp chiếu phim`, `rap chieu phim`, or `cinema`. The offline estimates use [OSRM pedestrian routes](https://routing.openstreetmap.de/routed-foot/table/v1/driving/105.844115,21.004209;105.8494092,21.0111297;105.8320759,21.0064535;105.8680193,20.9936444;105.8165021,21.0169956;105.857231,21.0233761;105.8426054,21.0039747;105.8555817,21.0244864?sources=0&annotations=distance,duration) with OpenStreetMap data. The targets in order are CGV Bà Triệu, BHD Star Phạm Ngọc Thạch, CGV Times City, the National Cinema Center, Hanoi Opera House, D8 and Hotel de l'Opera. Distances end near the mapped venues and exclude indoor walking.

- [Visual styles](assets/trip.css) control layout, typography, colors and spacing across rider screens. Scope a screen-only CSS change under its body selector, such as `body[data-screen="pickup"]`.
- [Trip state and navigation](assets/trip.js) contain screen routes, Back behavior, per-tab trip selections, review edits, shared actions and fictional test locations.
- [TalkBack simulation](talkback-demo.js) and its [styles](talkback-demo.css) handle gestures and the mode toolbar across screens.
- [Mock pickup lookup](pickup.js) lists four gates on Screen 04 by walking distance. Choose **Cổng Trần Đại Nghĩa** for the 250 m walk or **Cổng Parabol** for a 380 m route with an obstruction and a 420 m courtyard detour. These distances and obstacle reports are simulated.

## Run locally

Open [index.html](index.html) directly, or serve the Prototype directory with a static web server. Screen 04 simulates location entirely in the browser. It needs no location permission, network lookup or API key.

The location fixture follows the browser position.coords shape (latitude, longitude and accuracy). Each mock destination contains primary.formattedAddress and navigationPoints with a display name, coordinates, travel modes and usages. The local fixture supplies candidates around one demo origin. [Browser Geolocation](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPosition/coords) · [Google SearchDestinations](https://developers.google.com/maps/documentation/geocoding/search-for-destinations)

## Share through GitHub

Publish index.html, screens/, assets/, pickup.js and both talkback-demo files together.

For a screen review, name the screen number in the issue or pull request, attach a before/after screenshot, then check the preceding and following screens in normal and TalkBack demo modes.
