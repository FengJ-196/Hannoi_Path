# HanoiPath · Current prototype sitemap

Start at [01 Destination search](screens/01-search.html). The rider starts at D9. Screen 03 splits the journey into an independent walk or a booked ride. Both use the same walking screens.

**Preferences** opens from the top right of every phone screen. A rider can change high contrast, automatic voice guidance and vibration without leaving the current step. **Done** returns focus to the header button.

## Map at a glance

```mermaid
flowchart TD
    search["01–03 · Find a destination and choose transport"]
    recent["01 · Recent destination (D8 example)"]
    recent -->|Review D8| search
    booking["04–07 · Choose a gate and book"]
    walk["09 · Walk and recognize the landmark"]
    report["19 · Report an obstacle"]
    pickup["11 / 11a · Meet and verify"]
    ride["15 · Pickup confirmed → On the way → Drop-off reached"]
    done["18 · Trip complete"]
    search -->|Walk| walk
    search -->|Taxi or motorbike taxi| booking
    booking -->|Confirmed pickup| walk
    walk -->|Report| report
    report -->|Return or choose detour| walk
    walk -->|Recognize pickup| pickup
    pickup -->|Both parties confirm| ride
    pickup -->|Wrong vehicle| rejected["11 · Vehicle rejected"]
    rejected -->|Call or check again| pickup
    rejected -->|Confirm cancellation| review["06 · Review replacement ride"]
    review -->|Book ride| replacement["07 · Find another driver"]
    replacement -->|Same gate| pickup
    replacement -->|Changed pickup| walk
    pickup -->|Confirm ordinary cancellation| search
    ride -->|Finish at drop-off| done
    walk -->|Recognize destination entrance| done
    done -->|Search again| search
```

## Screen inventory in reading order

| Group | Screens and available paths |
|---|---|
| Destination and transport | [01 Search](screens/01-search.html) accepts typed input, **Voice search** or one sample **Recent destination**. The D8 shortcut goes directly to [02 Confirm destination](screens/02-destination.html). Unknown destinations open a bottom sheet on 01. **Edit search** restores focus to the existing query. Selecting a destination opens [03 Transport](screens/03-transport.html). Walk opens 09 and either ride service opens 04. |
| Pickup and booking | [04 Choose a pickup](screens/04-pickup.html) lists all four gates. Selecting one opens [05 Driver note](screens/05-trip-sharing.html), then [06 Review ride](screens/06-review-ride.html). Booking opens [07 Awaiting a driver](screens/07-request-pending.html). The presenter can trigger the booking confirmation (08) or timeout (07a) directly on 07. |
| Walking and recovery | [09 Walking directions](screens/09-walking.html) serves an independent walk or a pickup. A community report can appear during the D8 walk or when starting the Cổng Parabol walk from 08. The rider chooses **Use alternative path** or **Continue on current route**. Both return directly to walking guidance. Riders who keep their route can still switch paths later. Guidance pauses at the reported spot. **Confirm pickup arrival** opens 11. **Finish navigation** opens 18 for a direct walk. |
| Meeting and verification | [11 Pickup status](screens/11-driver-arrived.html) handles arrival, verification and cancellation. Ending the [11a pickup call](screens/11a-pickup-call.html) after driver arrival returns to **Driver coming to you** on 11 at the original pickup. Only mutual confirmation opens 15. **Wrong vehicle** keeps the booking active for a call or recheck. Confirming **Cancel and rebook** opens 06 with the itinerary and note prefilled and vision sharing off. Ordinary cancellation returns to 01. |
| Ride and arrival | [15 Ride status](screens/15-pickup-confirmed.html) announces pickup confirmation, ride start and drop-off. At drop-off, **Finish trip** opens [18 Ride complete](screens/18-trip-complete.html). **Search for another place** returns to 01. |
| Obstacle reporting | **Report obstacle** opens [19 Report obstacle](screens/19-report-obstacle.html) with the simulated current landmark. Type or dictate into one editable field. Cancel returns to the original cue. Submit pauses guidance and displays **Report received** on 09 with any available detour. |

## Compare with the submitted sitemap

The earlier **6-Sitemap – HanoiPath** uses 15 numbered screens. Use task names to compare versions because most screen numbers have changed.

| Design decision | Submitted sitemap | Current prototype | Wireframe review question |
|---|---|---|---|
| Entry | Rider Home offers walk, find pickup, book, and resume. A driver has a separate entry. | Search opens first. The rider chooses transport after confirming a destination. Gate selection is inside booking. | For someone comparing gates before choosing a destination, is the current order workable? |
| Booking feedback | Booking status belongs to one screen. | 07, 07a and 08 distinguish waiting, failure and confirmation. | Can someone listening distinguish “not booked yet” from a final failure and identify the next action? |
| Walking | One guidance group serves independent walks and pickup walks. | The prototype retains that reuse and separates blockage, detour, pause and arrival. | After accepting a detour or leaving a report, does the rider hear the next cue for the same destination? |
| Driver handoff | A driver entry and shared pickup check lead into the ride. | The rider verifies the driver and waits for confirmation on 11. The presenter triggers the driver’s response outside the phone. | Can the rider distinguish “my check matched” from “both checks matched”? |
| Reporting | Riders check the location and describe the blockage. | Screen 19 shows the current landmark and one description. Screen 09 announces the result. | Can riders review speech input, cancel, or submit and choose a detour? |

## Accessibility walkthroughs for the wireframe review

- **Walk, D9 to D8.** On 01, search for D8, confirm, and choose Walk. On 09, follow the lakeside route. Report the blockage through 19, choose Use alternative path on the notification, then confirm the entrance on 09. Check whether focus and speech identify the location, obstruction, alternative and arrival in that order.
- **Ride, D9 to the cinema.** Select Rạp Chiếu phim Quốc gia, choose Taxi, and compare the four gates on 04 using swipe right and left. Check whether each gate’s name, distance and sidewalk status are heard together before double-tap selects it. On 06, edit the pickup and verify the saved choice on return. On 07 and 11, test whether a rider can check status without accidentally confirming the booking or the driver match.
- **Across both paths.** Try explore by touch, swipe right, swipe left and double-tap in the browser’s TalkBack demo mode. Check keyboard focus, spoken switch states on 05 and 20, target size, contrast, and whether replay interrupts older speech. These are review prompts; native TalkBack and VoiceOver behavior requires device testing.

**Presenter controls outside the phone** simulate booking events on 07, movement and volunteer reports on 09, driver verification on 11 and ride start and drop-off on 15.
