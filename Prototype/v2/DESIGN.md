# HanoiPath V2 design record

**Direction B · Bold and functional** — [Revised screens](direction-b.png) · [Earlier Direction 2](direction2.png) · [First V2 concept](preview.png)

## Why this revision

- **Recognizable home screen.** The yellow pin and lake scene give HanoiPath a local identity. The scene disappears during confirmation and navigation, and when enlarged text needs the space.
- **One-handed use.** The main action fills the available width. Each gate is one target, with a separate confirmation step so riders can compare choices before committing. H1 and H6 informed these decisions.
- **A clear sequence.** “Your next turn is left” previews the turn. “Turn left now” and “Then walk 60 m” distinguish the immediate turn from the distance after it. A stop uses an octagon, the words “Stop here,” a pause message and a short alert. Riders can review a detour and decline it. This addresses H5 and H7.
- **Control over speech.** Voice guidance starts on. Riders can turn it off and still repeat a cue. With automatic voice off, the page uses status updates, focused headings and an urgent alert for a blockage. This supports H2 and H3. The demo controls follow the trip in reading order.
- **Comparable pickups.** The meeting side follows the gate name so riders can distinguish two pickups at the same gate before comparing distances and conditions. A rider can request a call for this trip and review the note on the driver information screen. Vision status is private by default.
- **Consistent screen size.** The desktop preview uses a 390 × 844 CSS pixel viewport. On phones the app fills the available screen. Long lists scroll between the header and controls, so the pickup confirmation stays within reach. Walking actions occupy the same rows as instructions change.
- **Enlarged text.** When the viewport is narrower than 19 rem or shorter than 42 rem, the header, content and actions scroll together. This gives enlarged instructions and pickup options the full screen without covering them with fixed controls.

These are design hypotheses. Test pronunciation, announcement timing, reach and nonvisual landmark recognition with blind and low-vision travelers using their own devices.

## Accessibility controls

Open **Accessibility** at the bottom of any V2 screen. Display and feedback choices apply immediately and persist locally when storage is available. [Research and contrast measurements](accessibility-research.md)

- Choose the system theme, light, dark or high contrast. The high contrast theme uses black, white and yellow, with text and shapes identifying each state. Light mode adds a navy edge to the yellow action button.
- Set text to 100%, 125%, 150% or 200% of the browser default.
- Choose brief or detailed walking cues and preview the speech speed. Brief cues retain the stopping point. Replay reads the full instruction. The app requests Vietnamese speech for local names, subject to device voice availability.
- Turn automatic voice guidance off to use native screen reader announcements. The facilitator’s TalkBack simulation runs independently.
- Vibration can be disabled on supported devices. Selection, turns, pauses, obstruction and completion use different patterns.

The paving, handrail and entrance mat are fictional landmarks in the D8 simulation. Verify real cues with local travelers before using them for actual directions.

## Directions considered

| Direction | Appearance | Benefit | Question to test |
|---|---|---|---|
| 1 · Warm and approachable | Ivory surfaces, Hanoi illustrations and a golden accent | Familiar local identity and a welcoming first screen | Does the illustration push the first action out of reach? |
| **2 · Bold and functional** | Midnight navy, white reading surfaces, signal yellow, large symbols and minimal illustration | A rider can locate the next action quickly, visually or by listening | Can riders distinguish a turn, a stop and a confirmation at a glance or from the first announcement? |
| 3 · High-contrast minimalism | Black, white and yellow with very little decoration | Few competing elements, especially when enlarged | Which riders prefer this contrast and how easily do they distinguish states? |

Choose 2 for the first iteration. Carry the Hanoi identity through the pin logo, Vietnamese place names and a small lakeside scene on the home screen. Give the most space to directions and decisions during a trip. Test light and dark surfaces as independent preferences. Avoid assigning a mode based on vision status.

## Principles from the [stakeholder interviews](../../Offical_Topic/topic.md)

| Principle | Design response | Evidence |
|---|---|---|
| Audio-first interaction | Read the current state, action and essential uncertainty. Group related details into one focus stop. | H3, H7, H8 |
| One-handed operation | Keep large actions in consistent positions near the thumb. Make each selectable row one target. | H1 |
| Environmental awareness | Keep sounds short, interruptible and optional. Leave traffic audible. | H2 |
| Glanceable information | Pair large type with high contrast, symbols and plain-language labels. | Low-vision feedback and professor’s notes |
| Predictable interaction | Use standard platform controls. Focus movement alone never submits a decision. | H3 |
| Explicit safety communication | Distinguish confirmed, reported and unknown conditions. Pause when directions become unreliable. | H5, H8 |
| User autonomy | Let riders decline detours, reports and disclosure. Keep disclosure private by default. | H4, H6, X1b |

## Visual system

Use the bundled Be Vietnam Pro family with UTF-8, comfortable line spacing and system fallback. Preserve Vietnamese marks in display text. Normalize accents only for search. Test enlarged text without clipping place names or warnings.

| Use | Proposed size at default zoom |
|---|---|
| Screen heading | 34–40 px |
| Primary information | 24–28 px |
| Body and secondary text | 20–22 px and 18 px |
| Main action label | 22–24 px |
| Navigation instruction | 28–36 px |
| Vehicle plate | 32–40 px |

| Color | Value | Use |
|---|---|---|
| Midnight | `#0B1736` | Text, navigation and dark surfaces |
| Signal yellow | `#FFD43B` | Main action and directional symbols with midnight ink |
| White / ivory | `#FFFFFF` / `#FAF9F4` | Reading surfaces |
| Blue | `#1746A2` | Selection and focus on light backgrounds |
| Green | `#12613D` | Confirmed outcomes |
| Red | `#A62222` | Warnings and rejection |

Use arrows for turns, an octagon for stop, a shield for verification, a pin for arrival, a circular check for confirmation and a square cross for rejection. Pair every color or icon with text and an accessible name.

Aim for 68–80 px primary controls, 56–64 px secondary controls, at least 52 px for icon controls and 88–112 px for selectable rows when practical. Allow rows to grow with text. Leave 12–16 px between actions. Separate irreversible or opposing choices and avoid precise dragging.

## Spoken interaction

Design the first announcement before arranging each screen. Answer where the rider is, what changed and what they can do next. A pickup option should convey the gate, street side, walking distance, obstruction or uncertainty and selection state together.

| Screen | Listen or Repeat reads |
|---|---|
| Search | Starting location, voice and text options |
| Pickup | Gate landmarks, walking distances and conditions |
| Ride review | Service, pickup, destination and driver-facing information |
| Walking | Current maneuver, landmark and distance |
| Blockage | Stop instruction, location, reason and choices |
| Driver arrival / verification | Driver, vehicle and full plate, paced character by character |

Target one or two swipes from the opening heading to voice entry, one stop per pickup and one activation each for replay, pause or calling the driver. Announce critical warnings automatically. On recovery, restore meaningful focus. Avoid duplicate speech, preserve access to replay and test with native readers separately from the browser simulation.

## Feedback proposals

| Event | Sound | Haptic cue |
|---|---|---|
| Action accepted | Short tick | One short pulse |
| Booking confirmed | Rising tones | Two pulses |
| Walking | Spoken direction | Optional short pulse |
| Obstruction | Descending alert before speech | Longer pulse |
| Vehicle mismatch | Distinct warning | Separated pulses |
| Trip complete | Gentle confirmation | Short confirmation |

Treat patterns as hypotheses. Test on physical phones with speakers and open-ear headphones. Visual and spoken status must remain available when haptics or tones are disabled.

## First implementation and evaluation

1. Open [destination search](index.html), choose D8 and Walk. Compare voice entry, typing and quick picks. Voice input is simulated.
2. On [walking guidance](walking.html), advance simulated movement. Replay, pause and resume. Confirm that the next turn never contradicts the current instruction.
3. Trigger the [obstruction](walking.html#blocked). Decline the detour, check that guidance remains paused, then accept the route to the same entrance. Require landmark recognition before completion.
4. Try [pickup selection](pickup.html) with screen-reader practice on and off. The rest of booking uses the shared prototype.

Use [Flow 1](../reviews/01-walking-quentin.md) and [Flow 2](../reviews/02-destination-hieu.md) for regression checks. Compare small screens, enlarged text, light and dark modes, one-handed operation and interrupted speech. Record completion, errors, time and perceived clarity with participants before drawing usability conclusions. All campus directions are fictional demo fixtures.
