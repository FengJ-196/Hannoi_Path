# HanoiPath frontend

## Edit a screen

Pick the screen number from the demo and open the matching file below. Each file contains the screen heading, visible controls, and any screen-specific JavaScript. For example, change the button wording and layout for pickup selection in `screens/04-pickup.html`. Use its local script to change what happens after refreshing the options.

Open a screen directly to review it with sample trip data. To test real selections and editing from Review ride, start at `index.html` and follow the trip. On Screen 07, use the external driver acceptance button to open the Ride booked pop-up, or simulate five minutes without a driver to open Request pending and test Keep searching.

| Screen | Editable HTML |
|---|---|
| 01 | [Search](screens/01-search.html) |
| 01b | [No destination found](screens/01b-no-match.html) |
| 02 | [Confirm destination](screens/02-destination.html) |
| 03 | [Choose how to go](screens/03-transport.html) |
| 04 | [Choose a pickup point](screens/04-pickup.html) |
| 05 | [For the driver](screens/05-trip-sharing.html) |
| 06 | [Review ride](screens/06-review-ride.html) |
| 07 | [Finding a driver](screens/07-request-pending.html) |
| 07a | Request pending: pop-up on [Screen 07](screens/07-request-pending.html) |
| 08 | Ride booked: pop-up on [Screen 07](screens/07-request-pending.html) |
| 09 | [Walking directions](screens/09-walking.html) |
| 09a | [Sidewalk blocked](screens/09a-sidewalk-blocked.html) |
| 09b | [Alternative route](screens/09b-alternative-route.html) |
| 09c | [Guidance paused](screens/09c-guidance-paused.html) |
| 10 | [Confirm arrival](screens/10-walking-arrival.html) |
| 11 | [Ride arrived](screens/11-driver-arrived.html) |
| 11a | [Pickup call](screens/11a-pickup-call.html) |
| 12 | [Meeting point agreed](screens/12-meeting-point.html) |
| 13 | [Verify driver](screens/13-verify-driver.html) |
| 13a | [Pickup rejected](screens/13a-pickup-rejected.html) |
| 14 | [Awaiting verification](screens/14-awaiting-verification.html) |
| 15 | [Pickup confirmed](screens/15-pickup-confirmed.html) |
| 16 | [Ride in progress](screens/16-ride-in-progress.html) |
| 17 | [Drop-off reached](screens/17-drop-off.html) |
| 18 | [Trip complete](screens/18-trip-complete.html) |
| 19 | [Report obstacle](screens/19-report-obstacle.html) |
| 19a | [Choose a location](screens/19a-non-blind-location-search.html) |
| 19b | [Report obstacle, blind path](screens/19b-blind-obstacle-report.html) |
| 21 | [Report received](screens/21-report-received.html) |

## Shared code

- [Visual styles](assets/trip.css) control layout, typography, colors and spacing across rider screens. Scope a screen-only CSS change under its body selector, such as `body[data-screen="pickup"]`.
- [Trip state and navigation](assets/trip.js) contain screen routes, Back behavior, per-tab trip selections, review edits, shared actions and fictional test locations.
- [TalkBack simulation](talkback-demo.js) and its [styles](talkback-demo.css) handle gestures and the mode toolbar across screens.
- [Mock pickup lookup](pickup.js) lists all five simulated street-side gate pickups on Screen 04, nearest first. Start at D9, search for Rạp Chiếu phim Quốc gia (87 Láng Hạ), choose transport, then choose a gate. **Cổng Trần Đại Nghĩa (HUST Entrance)** carries its own obstacle-free 250 m route through campus. The coordinates, walking distances and gate availability are demo fixtures.

## Run locally

Open [index.html](index.html) directly, or serve the Prototype directory with a static web server. Screen 04 simulates location entirely in the browser. It needs no location permission, network lookup or API key.

The location fixture follows the browser position.coords shape (latitude, longitude and accuracy). Each mock destination contains primary.formattedAddress and navigationPoints with a display name, coordinates, travel modes and usages. The local fixture supplies candidates around one demo origin. [Browser Geolocation](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPosition/coords) · [Google SearchDestinations](https://developers.google.com/maps/documentation/geocoding/search-for-destinations)

## Share through GitHub

Publish index.html, screens/, assets/, pickup.js and both talkback-demo files together.

For a screen review, name the screen number in the issue or pull request, attach a before/after screenshot, then check the preceding and following screens in normal and TalkBack demo modes.
