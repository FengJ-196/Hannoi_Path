# HanoiPath · Current prototype sitemap

Start at [01 Destination search](screens/01-search.html). The rider starts at D9. Screen 03 splits the journey into an independent walk or a booked ride. Both use the same walking screens.

**Preferences** opens from the top right of every phone screen. A rider can change high contrast, automatic voice guidance and vibration without leaving the current step. Vision sharing is optional for the current ride before submission. **Done** returns focus to the header button.

## Map at a glance

```mermaid
flowchart TD
    search["01–03 · Find a destination and choose transport"]
    recent["01 · Recent destination (D8 example)"]
    recent -->|Review D8| search
    booking["04–07 · Choose a gate and book"]
    walk["09 · Walk and recognize the landmark"]
    pickup["11 · Waiting for driver"]
    check["11a · Is this your driver?"]
    call["11b · Pickup call"]
    ride["15 · On the way → Drop-off reached"]
    done["18 · Navigation complete"]
    search -->|Walk| walk
    search -->|Taxi or motorbike taxi| booking
    booking -->|Confirmed pickup| walk
    walk -->|Report obstacle| report["19 · Report obstacle"]
    report -->|Cancel or submit| walk
    walk -->|Recognize pickup| pickup
    pickup -->|Call driver| call
    call -->|End call| pickup
    pickup -->|Driver confirms rider aboard| check
    check -->|No| pickup
    check -->|Yes| ride
    ride -->|Finish at drop-off| search
    walk -->|Recognize destination entrance| done
    done -->|Search again| search
```

## Screen inventory in reading order

| Group | Screens and available paths |
|---|---|
| Destination and transport | [01 Search](screens/01-search.html) accepts typed input, **Voice search** or one sample **Recent destination**. The D8 shortcut goes directly to [02 Confirm destination](screens/02-destination.html). Unknown destinations open a bottom sheet on 01. **Edit search** restores focus to the existing query. Selecting a destination opens [03 Transport](screens/03-transport.html). Walk opens 09 and either ride service opens 04. |
| Pickup and booking | [04 Choose pickup](screens/04-pickup.html) opens [06 Review ride](screens/06-review-ride.html). Edit destination, service or pickup, then submit to [07 Booking status](screens/07-request-pending.html). |
| Walking and recovery | [09 Walking directions](screens/09-walking.html) serves both walks. [19 Report obstacle](screens/19-report-obstacle.html) returns to the current cue after cancellation or to a receipt after submission. The D9–D8 camera demo can simulate space to pass or a blocked path requiring a detour. Confirm pickup arrival opens 11. Finish navigation opens 18. |
| Meeting and verification | [11 Waiting for driver](screens/11-driver-arrived.html) offers [11b Pickup call](screens/11b-pickup-call.html). Ending the call returns to waiting. Driver confirmation opens [11a Driver check](screens/11a-driver-check.html). No returns to waiting with the same booking. Yes opens 15. |
| Ride and arrival | [15 Ride status](screens/15-pickup-confirmed.html) opens at **On the way**. At drop-off, **Finish trip** returns directly to 01. Direct walks finish on [18 Navigation complete](screens/18-trip-complete.html). |

## Compare with the submitted sitemap

The earlier **6-Sitemap – HanoiPath** uses 15 numbered screens. Use task names to compare versions because most screen numbers have changed.

| Design decision | Submitted sitemap | Current prototype | Wireframe review question |
|---|---|---|---|
| Entry | Rider Home offers walk, find pickup, book, and resume. A driver has a separate entry. | Search opens first. The rider chooses transport after confirming a destination. Gate selection is inside booking. | For someone comparing gates before choosing a destination, is the current order workable? |
| Booking feedback | Booking status belongs to one screen. | 07, 07a and 08 distinguish waiting, failure and confirmation. | Can someone listening distinguish “not booked yet” from a final failure and identify the next action? |
| Walking | One guidance group serves independent walks and pickup walks. | Both walks share the same controls. A mild obstacle allows continuing, while a blocked path requires a detour. | After accepting a detour or dismissing an alert, does the rider hear the next cue for the same destination? |
| Driver handoff | A driver entry and shared pickup check lead into the ride. | The driver confirms first on 11. The rider then checks the name and plate on 11a. | Can the rider tell that choosing No keeps the booking active? |
| Obstacle response | The earlier flow allowed rider reports. | Riders can report an obstacle on either walk. The D8 camera demo is separate. | Can a rider tell when a detour is required? |

## Accessibility walkthroughs for the wireframe review

- **Walk, D9 to D8.** Try both [camera scenarios](README.md#camera-demo-on-the-d9-to-d8-walk). Confirm only the partial obstruction permits continuing on the current route.
- **Ride, D9 to the cinema.** Select Rạp Chiếu phim Quốc gia, choose Taxi, and compare the four gates on 04 using swipe right and left. Check whether each gate’s name, distance and sidewalk status are heard together before double-tap selects it. On 06, edit the pickup and verify the saved choice on return. On 07 and 11, test whether a rider can check status without accidentally confirming the booking or the driver match.
- **Across both paths.** Try explore by touch, swipe right, swipe left and double-tap in the browser’s TalkBack demo mode. Check keyboard focus, spoken switch states in Preferences, target size, contrast, and whether replay interrupts older speech. These are review prompts; native TalkBack and VoiceOver behavior requires device testing.

**Presenter controls outside the phone** simulate booking events on 07, movement and camera detections on 09, driver confirmation on 11 and drop-off on 15.
