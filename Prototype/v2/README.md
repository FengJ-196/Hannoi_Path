# HanoiPath V2 — Design and prototype handoff

13 December 2026 · Direction B, “Bold and functional”

HanoiPath helps blind and low-vision adults in Hanoi plan a trip, follow walking instructions and choose a place to meet a driver. **V2 covers destination search, travel choices, the D9–D8 walking demo and pickup selection.** After pickup confirmation, the existing booking prototype takes over. That transition explains the change in appearance on the **For the driver** screen.

The most important decision to review is what happens when a route becomes unreliable. The app interrupts the walking cue, announces a reported blockage and pauses. The traveler can hear the details, decline a detour or choose a new route. At the destination, the traveler decides whether they recognize the entrance.

![Three HanoiPath screens. The home screen offers voice or typed search. A walking cue says to turn left now and walk 60 metres. A stop screen shows that guidance is paused and offers a detour or the choice to stay paused.](direction-b.png)

## Open the prototype

For the interactive demo, keep the entire `Prototype/` folder together. V2 uses the shared trip data, pickup lookup, screen-reader simulator and booking screens in its parent folder. If you are reading this on GitHub, download the project first.

With Python installed, open a terminal in `Prototype/` and run the following command.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [HanoiPath V2 on your computer](http://127.0.0.1:8000/v2/). The address works while the server is running on that computer. You can also open [index.html](index.html) directly. Use the local server for the full trip so the pages share browser storage.

**The demo uses fictional locations, distances, obstacles and tactile landmarks.** Voice search returns a preset destination. A facilitator advances the walk using the controls outside the phone. The prototype simulates ride requests and driver responses.

## Three walkthroughs

### 1. Walk from D9 to D8

1. Choose **D8** under **Quick picks**, then **Walk**. You can also type `toa d8` to try search without Vietnamese accents.
2. Try **Repeat cue**, **Pause guidance** and **Resume guidance**. The first instruction previews a left turn. Select **Reach next point** outside the phone to hear “Turn left now” followed by the distance after the turn.
3. Select **Reach next point** again. The app should stop guidance and show **Stop here**. The warning describes parked motorbikes and barriers reported on the south path at Hồ Tiền.
4. Choose **Review detour**, then **Keep paused**. Check that the app waits for a decision. Reopen **Review detour** and choose **Use this route**.
5. Advance through the 235 m detour using **Reach next point** three times. At **Check arrival**, choose **I’m not sure**. Guidance should stay paused. Choose **Check entrance again**, then **I recognize the entrance** to finish.

For a shorter review, open the [blocked-path scenario](walking.html#blocked) in a fresh tab.

### 2. Compare pickups and request a call

Choose **Rạp Chiếu phim Quốc gia** from the home screen, then **Taxi** or **Motorbike taxi**. The two nearest options share a gate name. Their meeting sides and reported conditions differ.

| Pickup at Cổng Trần Đại Nghĩa | Walk from D9 | Information available |
|---|---:|---|
| Street side | 220 m | Nearest. A rider reported a blockage by the gate sign. |
| Inside gate | 250 m | Sidewalk condition unknown. |

The meeting side follows the gate name so a rider can distinguish the two options early in the announcement. “Nearest” refers to walking distance. “Unknown” means the app lacks a condition report.

Choose a gate, select **Ask the driver to call on arrival**, then **Confirm pickup**. On **For the driver**, check for the note “Please call me when you arrive.” The standard pickup request asks the driver to say their name and plate number. Sharing vision status is a separate choice and starts off.

### 3. Try different ways of using the same trip

Open **Accessibility** at the bottom of any V2 screen. Changes apply immediately and persist across V2 pages when the browser allows local storage.

| Setting | Available choices | What to check |
|---|---|---|
| Theme | System, Light, Dark, High contrast | The stop symbol, action labels and selected gate remain distinguishable. |
| Text size | 100%, 125%, 150%, 200% | Long names wrap. The last pickup and confirmation remain reachable. |
| Automatic voice guidance | On or off | With a native screen reader, try turning app speech off. Replay remains available. |
| Walking cues | Detailed or Brief | Brief cues keep the stopping point. Replay gives the full instruction. |
| Speech speed | 0.75×, 1×, 1.25×, 1.5× | Use **Preview voice** to hear the chosen pace and a Vietnamese place name in Detailed mode. |
| Vibration | On or off where supported | Compare selection, turn, pause, obstruction and completion feedback. |

The **TalkBack demo** outside the phone lets a reviewer practice gestures in a browser. For testing with Android TalkBack or iPhone VoiceOver, leave the simulator off. Listen for overlapping voices, missed warnings and the pronunciation of Hồ Tiền and Cổng Trần Đại Nghĩa.

## Why we chose Direction B

The team explored a warm illustrated design, a bold navy-and-yellow design and a minimal black-and-white design with yellow accents. Direction B keeps the Hanoi lake scene on the home screen and gives the walking instruction the most space during a trip. High contrast is available as a personal preference.

The design responds to the project's [Hanoi stakeholder interviews](../../Offical_Topic/topic.md).

| What travelers described | Design response |
|---|---|
| One hand may be holding a cane (H1). | Large full-width actions stay in predictable positions. A whole gate row acts as one selection target. |
| Traffic needs to remain audible (H2). | Riders can interrupt speech, use brief instructions and replay details when ready. |
| Travelers already use familiar screen-reader gestures (H3). | Standard controls, headings, status announcements and keyboard navigation support the main tasks. |
| Some riders want to keep their vision status private (H4, H6). | A rider can request a call independently of disclosure. |
| Sidewalks change and routes depend on recognizable cues (H5, H7). | The app distinguishes reported and unknown conditions, pauses for obstructions and asks the traveler to confirm arrival. |
| Crowded gates make it hard to identify a driver (H8). | The pickup includes the meeting side, and the booking flow asks for spoken driver and plate identification. |

### Visual specifications

The desktop preview measures **390 × 844 CSS pixels**. On phones, the app uses the available viewport. At the default size, longer lists scroll between the header and actions. When enlarged text leaves too little space, the whole screen scrolls so fixed controls cannot cover the content.

V2 uses Be Vietnam Pro for Vietnamese text. At the default browser font size, walking commands are 42 px, distances are 28 px, and instruction details are 22 px. Primary buttons are at least 70 px tall and header controls are at least 52 px tall.

| Color pair | Contrast | Use |
|---|---:|---|
| Navy on white | 17.65:1 | Main text |
| Navy on signal yellow | 12.38:1 | Primary actions |
| White on red | 7.31:1 | Stop instruction |
| White on green | 7.49:1 | Completion |

The yellow fill against white measured only 1.43:1, so light mode adds a 2 px navy outline. Text, shapes and symbols also communicate each state. The [research brief](accessibility-research.md) contains the calculations, published studies and comparisons with WeWALK, Google Maps, Apple Maps and Uber.

## What we verified

- **Desktop layout.** Chrome checks covered 14 screen states at 390 × 844 px, including pause, detour review, uncertain arrival and pickup selection.
- **Enlargement and navigation.** All 45 browser layout checks passed across five viewport and text-size combinations. Checks included 320 px width, 200% text, keyboard selection through all five gates and access to confirmation.
- **Preferences and handoff.** Browser tests checked persistence between pages, keyboard dismissal of settings, the paused warning and the driver call note.
- **Device feedback.** Simulated speech and vibration APIs verified the requested language, playback rate and vibration events. Actual pronunciation, physical vibration and native screen-reader timing still need device testing.

## What to review with travelers

Run the walkthroughs with blind and low-vision participants using their preferred phone settings. Record where they hesitate, replay a cue, make a wrong selection or ask for help. The browser checks establish layout and interaction behavior. Participant testing will show how well the design supports independent travel.

1. Can the traveler tell an upcoming turn from an immediate turn after hearing the cue once?
2. After declining a detour, can they tell that guidance is paused and find the route review again?
3. Can they distinguish the two sides of the gate and explain what is known about each sidewalk?
4. Can they request a call and tell exactly what the driver will receive?
5. With local travelers, identify which real landmarks can be recognized consistently. The paving, handrail and mat in this demo are examples requiring field verification.

## Project files

- [Design decisions](DESIGN.md) and [accessibility research](accessibility-research.md) explain the rationale and sources.
- [Home and destination](index.html), [walking](walking.html) and [pickup](pickup.html) are the three V2 entry pages.
- [Search and pickup behavior](preview.js), [walking states](walking.js), [preferences](appearance.js) and [speech and vibration](feedback.js) contain the interaction logic.
- [Layout](style.css) and [Direction B styling](direction2.css) control sizing, spacing, themes and focus indicators.
- [Shared prototype guide](../README.md) maps the remaining booking, verification, ride and reporting screens.
