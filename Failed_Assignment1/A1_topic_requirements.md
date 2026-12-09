# Topic A1: Independent Travel and Ride Booking for Blind and Low-Vision Adults in Hanoi

**Team:** Mixtures
**Platform:** Mobile app (iOS / Android)
**Basis:** Topic brief and stakeholder meeting held on 08 Nov 2026 (31 interview turns with 5 stakeholders)

Source references used in this document: **T#** is the interview turn number; **H1-H8, X1, X1b, X2** are the evidence items unlocked during the meeting; **Brief** means the original topic brief.

---

## 1. Topic Overview

### 1.1 Context
Blind and low-vision adults living and working in Hanoi must navigate busy streets with narrow, often obstructed sidewalks every day. A local association for the blind wants an app that helps members move around more independently and rely less on a sighted guide.

### 1.2 Product goal
Help users travel from one place to another independently, find the nearest pickup point, and book a motorbike-taxi or taxi safely.

### 1.3 Core functions in the brief (non-exhaustive)
- Real-time voice-guided navigation.
- Find and confirm the nearest pickup point.
- Book a motorbike-taxi / taxi.
- Compatibility with screen readers (VoiceOver / TalkBack).

### 1.4 Technical and implementation constraints (Brief)
- Mainstream iOS and Android smartphones.
- English language.
- Open map data.
- 4G network.
- No assumption that the user owns specialized assistive hardware.

---

## 2. Stakeholders and Evidence Base

| Stakeholder | Role | What they contributed | Reliability notes |
|---|---|---|---|
| **Anh Minh** | Visually impaired adult, employed; walks, sometimes takes the bus; uses a cane and VoiceOver/TalkBack | Memorized, landmark-based routes; one-handed phone use; strong dislike of new gestures; does not want location tracking | First-hand. Rarely uses navigation apps, so he is a likely low-adoption user. |
| **Chị Lan** | Visually impaired adult; uses a cane; goes out little, uses ride-hailing for far trips | Reluctance to disclose blindness when booking after a driver cancelled; trouble identifying the car; blocked sidewalks; wants drop-off near the door | First-hand. Often said "let me think more", so several answers are unresolved. |
| **Em Hải** | Low-vision university student; technically skilled | Open-ear audio habit; confusion with several vehicles at a gate; blocked sidewalks; many feature ideas (AI/camera, voice, shared map) | First-hand. Ideas are solution-driven and not all are tested against failure cases. |
| **Anh Tuấn** | Motorbike-taxi driver (ride-hailing app) | Pickup and verification routine; time pressure; wants to know in advance if the passenger is blind; will not touch or carry passengers | First-hand for the driver side. Income depends on short waiting times. |
| **Chị Hoa** | Staff member at the district association; sighted | Members dislike pity and patronizing language; association wants member-contributed location and obstacle data for reporting to donors | Second-hand about members' experience. Her data idea is not yet thought through. |

**Coverage gaps:** Ages and exact levels of vision were not collected. No sighted-guide or volunteer perspective beyond Chị Hoa. Only one driver was interviewed. Total blindness versus low vision was not systematically compared.

---

## 3. Key Findings from the Stakeholder Meeting

| ID | Finding | Source |
|---|---|---|
| H1 | Users hold the cane in one hand, so the phone must be usable with **one hand and one finger**. When necessary they stop briefly and act quickly. | Minh T3 |
| H2 | Users never block their ears because they must hear traffic. They use the **phone speaker or open-ear headphones**, not earbuds. | Hải T17 |
| H3 | Users know VoiceOver/TalkBack gestures and **will not learn new gestures**. An app with custom gestures will be abandoned. | Minh T4, Hải T26 |
| H4 | Users may **avoid disclosing blindness when booking**. A driver once cancelled and drove away after seeing a cane. | Lan T8 |
| H5 | Sidewalks are blocked by parked motorbikes and stalls, so "walk straight 50 meters" is unusable. Users step into the road and have been injured. Sidewalk status changes daily. | Lan T12-13, Hải T25, T27 |
| H6 | Members dislike pity and patronizing language. They want to be treated normally and **decide for themselves**. | Hoa T23-24 |
| H7 | Users navigate by **non-visual landmarks** (sounds, turns, slope, smells) and memorized routes. For new places they ask people first. | Minh T2, T5-6 |
| H8 | With several vehicles at a gate, the user cannot identify the right one, and the driver cannot find the user either. Both are stuck. | Hải T25, T31 |
| X1 | The association wants **member-contributed location and obstacle data** to improve services and report to donors. Details are undefined. | Hoa T24 |
| X1b | Users do **not** want continuous tracking or saved travel history. Reporting an obstacle themselves is acceptable if it is **not stored** against them. | Minh T6, Lan T14 |
| X2 | The driver wants to know **in advance** if the passenger is blind, so he can park at the door and plan the wait. He worries about responsibility and lost time. | Tuấn T18, T21 |

### Additional observations (no evidence code)
- **Pickup coordination happens mostly by phone.** The driver calls first because in-app messages are too slow at a busy gate. He gives his name, helmet colour, bike, and plate number, and asks the passenger's name, destination, and position (Tuấn T29-30).
- **Driver waiting tolerance is about 3 to 5 minutes.** Guards and police also dislike long stops at gates (Tuấn T20, T29-30).
- **Drivers will not touch or carry passengers.** They offer verbal help and respect a refusal (Tuấn T19-20).
- **Lan prefers a safer, longer route** but does not want to walk far alone on an unknown road. She would rather be **dropped close to the door** (T13-14).
- **A neutral request** to the driver such as "please say your name and the car number when you arrive" is acceptable to Lan, but she is unsure how drivers will react (T10-11).
- **Mixed-language interviews:** some answers (Hoa T22, Hải T28) were given in Vietnamese.

---

## 4. Requirements

Priority uses MoSCoW: **M** = Must, **S** = Should, **C** = Could.

### 4.1 Functional requirements

| ID | Requirement | Pri. | Source |
|---|---|---|---|
| FR-01 | Provide real-time spoken turn-by-turn navigation from the user's position to a pickup point and from drop-off to the final destination. | M | Brief |
| FR-02 | Guidance must not rely only on distance instructions such as "walk straight 50 meters". It must use turns, crossings, named places, and other non-visual landmarks available in open map data. | M | H5, H7 |
| FR-03 | Never instruct the user to walk in the roadway. When sidewalk status is unknown or reported blocked, the app must say so and offer a safer alternative, even if longer. | M | H5, Lan T13 |
| FR-04 | Find the nearest pickup point and confirm it by voice. Selection must weigh **walking distance, reachability, and closeness to the destination door**, not only proximity to the user. | M | Brief, Lan T13-14 |
| FR-05 | Let the user book a motorbike-taxi or taxi and show booking, driver, and vehicle details in a screen-reader-friendly form. | M | Brief |
| FR-06 | **Pickup verification:** announce driver arrival by voice, read out the driver's name and plate, and let the user and driver confirm each other (booked name and destination on the driver's side; driver name and plate on the user's side). | M | H8, Tuấn T18, T29-30 |
| FR-07 | Support a **one-tap in-app voice call** between user and driver, since drivers phone passengers first at busy gates. | S | Tuấn T29-30 |
| FR-08 | Send the driver a **neutral pre-arrival request** by default, such as "Please say your name and plate number when you arrive", which does not mention blindness. | S | Lan T10-11 |
| FR-09 | **Disclosure is the user's choice**, set per ride and off by default. A driver sees blindness or low-vision status only if the user opts in. | M | H4, X2 |
| FR-10 | Provide a driver-side view with the passenger's name, the exact pickup point, and the user's chosen pickup note. | S | Brief (drivers as users), Tuấn T18 |
| FR-11 | Let users **report an obstacle themselves** by voice or one tap, only when they choose to. Reports are anonymous and are not linked to a personal travel history. | S | X1, X1b, Minh T6 |
| FR-12 | Share only **aggregated, anonymous** obstacle and location data with the association, and only after user opt-in. | S | X1, X1b |
| FR-13 | Offer optional voice commands as a **supplement** to standard screen-reader interaction, never a replacement. | C | Hải T16-17 |
| FR-14 | Allow users to keep personal landmark notes or frequent routes **stored on the device only**. | C | H7, Minh T2 |

### 4.2 Usability and non-functional requirements

| ID | Requirement | Pri. | Source |
|---|---|---|---|
| UR-01 | Be fully compatible with **VoiceOver and TalkBack**. Use **only standard platform gestures**; no custom or multi-finger gestures. All controls need meaningful labels and a logical focus order. | M | Brief, H3 |
| UR-02 | All core tasks (navigate, confirm pickup, book, verify driver) must be completable with **one hand and single-finger gestures**. | M | H1 |
| UR-03 | Allow interruption: the user can pause and resume guidance, and the app returns to the last meaningful step without losing the trip state. | S | H1 |
| UR-04 | Voice output must work through the **phone speaker or open-ear headphones**. The app must not require earbuds and must not play music or sounds that mask traffic. Provide adjustable volume and speech rate. | M | H2 |
| UR-05 | Use **neutral, respectful wording**. No pity or praise language; the user stays in control and confirms choices. | M | H6 |
| UR-06 | Use location **only during an active trip**. Do not store continuous location or travel history by default. Any data sharing requires explicit opt-in and can be revoked. | M | X1b |
| UR-07 | Keep onboarding minimal and familiar, since users with working routines will not invest in learning a new app. | S | Minh T4-5 |
| UR-08 | The pickup handover (driver arrival to boarding) should fit within the driver's tolerated waiting time of about **3 to 5 minutes**. | S | Tuấn T20, T29-30 |
| UR-09 | Guidance must stay usable on a **4G connection** and handle a dropped connection with a clear spoken message. | S | Brief (derived) |
| UR-10 | Give accessible, spoken error messages and confirmations for every critical step, such as booking, pickup, and verification. | M | Brief (derived) |

Measurable usability targets (effectiveness, efficiency, satisfaction per ISO 9241-11) are to be set in the usability requirements document, using the requirements above as the basis.

### 4.3 Technical constraints
- Mainstream iOS and Android smartphones only. No dependence on specialized assistive hardware or wearables (Brief).
- Open map data (Brief). Sidewalk conditions are not expected to be reliably present in it, so FR-03 and FR-11 are the mitigation.
- 4G connectivity (Brief).
- English-language interface (Brief). See open question Q1.

---

## 5. Stakeholder Conflicts and Proposed Resolutions

| # | Conflict | Proposed resolution | To confirm with |
|---|---|---|---|
| C1 | **Association (X1)** wants location and obstacle data. **Users (X1b)** reject tracking and saved history. | Opt-in, user-initiated, anonymous obstacle reports. The association receives aggregated data only. No individual history. (FR-11, FR-12, UR-06) | Chị Hoa (what donors actually need); Minh, Lan |
| C2 | **Driver (X2)** wants to know the passenger is blind. **User (H4)** wants to avoid disclosure after being cancelled on. | Disclosure is optional and per ride (FR-09). Default to a neutral arrival request (FR-08). Consider a waiting-time or cancellation rule that protects both sides. | Anh Tuấn, Chị Lan; ride platform policy |
| C3 | **Hải** proposes camera/AI features. Other evidence points to constraints: one hand is occupied by the cane, darkness and rain, 4G, mainstream phones, and no tested fallback. | Do not rely on camera AI for safety-critical functions in v1. Prefer audio and voice confirmation. | Hải; team technical review |
| C4 | **Lan** accepts a longer safe route but does not want to walk long alone on an unknown road. | Weight pickup and drop-off selection toward accessibility and door proximity (FR-04), with the longer route as an option, not the default. | Lan, Anh Tuấn (feasibility of stopping near doors) |

---

## 6. Stakeholder Ideas Assessed

| Idea (source) | Assessment | Decision for v1 |
|---|---|---|
| Camera reads the plate number (Hải T25) | Fails in dark or rain, needs the camera aimed with one hand free, and Hải had no fallback (T26). | Not in v1 |
| Camera/AI obstacle detection (Hải T27) | Safety-critical, so false negatives are dangerous. Needs the camera aimed while walking with a cane. | Not in v1 |
| Voice announces nearby vehicle, e.g. "a motorbike is stopping on your left" (Hải T26) | Needs reliable sensing. Not feasible with the mainstream-phone constraint alone. | Park for later |
| Photo recognition (Hải T16) | Not tied to travel or pickup tasks. | Out of scope |
| Voice commands (Hải T16-17) | Matches the open-ear habit. Must not replace screen-reader gestures. | Could (FR-13) |
| Shared map where people mark obstacles (Hải T28) | Useful, but conflicts with C1 unless anonymous and opt-in. | Should (FR-11, FR-12) |
| Driver announces name and plate on arrival (Lan T10) | Acceptable to Lan and consistent with driver routine. | Should (FR-06, FR-08) |

---

## 7. Open Questions, Risks and Assumptions

### Open questions
- **Q1.** The brief requires English, but interviews were partly in Vietnamese and users are in Hanoi. Confirm whether English-only is acceptable to the association.
- **Q2.** How will obstacle data be validated and kept current, given that sidewalks change daily (Lan T13)?
- **Q3.** What exactly does the association need for donor reporting, and is aggregated data enough (X1)?
- **Q4.** Can a ride platform or the association support a fair rule for drivers who wait for a passenger who needs extra time (C2)?
- **Q5.** What are the age range and vision-level mix of members? Not collected.
- **Q6.** Will the app be a standalone booking service or integrate with existing ride-hailing platforms? The brief does not say, and the answer affects the driver-side design (FR-05, FR-10).

### Risks
- **Adoption:** Minh relies on memory and may not use a navigation app (T4-5).
- **Safety:** Open map data may not reflect blocked sidewalks, so guidance can be wrong.
- **Driver acceptance:** Driver reaction to the neutral request and to blind passengers is unvalidated (Lan T11).
- **Evidence limits:** Only one driver and one staff member were interviewed. Chị Hoa's input is second-hand.

### Assumptions
- Users are already comfortable with VoiceOver/TalkBack (H3).
- Users and drivers both carry a 4G smartphone.
- Pickup and drop-off points can be chosen from open map data and confirmed by the user.

---

## 8. Scope Summary

**In scope for v1:** voice-guided navigation (FR-01 to FR-03), pickup point selection (FR-04), booking and driver verification (FR-05 to FR-10), optional anonymous obstacle reporting (FR-11, FR-12), and the usability requirements UR-01 to UR-10.

**Out of scope for v1:** camera/AI recognition of plates, obstacles, or photos; specialized hardware; persistent tracking of user location history.
