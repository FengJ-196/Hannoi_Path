# 00. Shared Decisions (the whole team must follow these exactly)

The source document for the topic is **A1_topic_requirements.md** (called "Topic Requirements" below). All codes such as FR-04, UR-02, H5, C1 and T12 come from that file.

**How we work:** every shared decision is already fixed in this file, so everyone works independently and nobody has to wait for anyone else. If you think a decision here is wrong, **do not change it yourself**. Write your concern in the "Notes for final meeting" section at the end of your own part, and the team will decide.

## Who does what

| Member | Responsibility |
|---|---|
| **A** | Personas, Task 1.1 to 1.3, the Product details section of the Usability Requirements Document, and merging the final answer file |
| **B** | Task 1.4, Task 3, and the main body of the Usability Requirements Document |
| **C** | Task 2 |
| **D** | Task 4, User stories, Empathy map |

## 1. General rules
- Working product name: **HanoiPath v1.0** (use exactly this name).
- All writing is in **English**.
- **No images and no source code.** Describe diagrams in text or tables.
- When you cite evidence, put the source code in brackets, for example (H5, T12) or (FR-06).
- Each person writes their part in Word or Google Docs and sends it back as .docx.

## 2. The five personas (fixed profile cards)
Ages are **real chronological ages** recorded from client interview profiles.

| ID | Name | Age (real) | Profile | Main goal | Main barrier | Sources |
|---|---|---|---|---|---|---|
| P1 | **Minh** | 35 | Visually impaired adult, employed, uses a cane and VoiceOver/TalkBack, walks or takes the bus | Reach work and new places on his own | Relies on memorized routes, sees little reason to use a navigation app, refuses to learn new gestures, does not want location tracking | H1, H3, H7, X1b |
| P2 | **Lan** | 52 | Visually impaired adult, uses a cane, goes out little, uses ride-hailing for far trips | Book a ride and be dropped close to the door without being refused | Fears cancellation if she discloses blindness, cannot identify the car, blocked sidewalks, dislikes being tracked | H4, H5, X1b |
| P3 | **Hải** | 20 | Low-vision university student, tech-savvy, uses phone speaker or open-ear headphones | Get from the university gate to the correct motorbike independently | Several vehicles arrive at once and he cannot read plates, sidewalks are blocked, needs to keep ears open for traffic | H2, H3, H5, H8 |
| P4 | **Tuấn** | 30 | Motorbike-taxi driver on a ride-hailing app | Complete pickups quickly and safely and keep earning | Waiting time is lost income (about 3 to 5 minutes tolerance), cannot find or identify the passenger, will not touch or carry passengers | X2, T18-T21, T29-T30 |
| P5 | **Hoa** | 45 | Staff member at the district association for the visually impaired (sighted) | Help members travel independently and report results to donors | Lacks obstacle and location data, members dislike patronizing language, tension between data collection and members' privacy | H6, X1 |

## 3. The four usage scenarios

| ID | Scenario | Linked to |
|---|---|---|
| S1 | Navigate by voice to the pickup point | FR-01 to FR-04 |
| S2 | Book a motorbike-taxi or taxi | FR-05, FR-09 |
| S3 | Verify the driver and board the correct vehicle | FR-06 to FR-08 |
| S4 | Report an obstacle (optional) | FR-11, FR-12 |

## 4. Use-case for Task 3 and its user story
- Use-case: **S3 with persona P3 (Hải)** at the university gate.
- User story **US-03** (use this exact sentence): *"As Hải, a low-vision student, I want to confirm by voice that the motorbike arriving at my gate is my booked driver, because I cannot read plates or see faces and I am afraid of getting on the wrong bike."* (H8, FR-06)

## 5. Similar systems (Task 1)
- **Grab** (ride booking and pickup) and **Google Maps** (walking navigation).
- The person doing Task 1 must **install and test both apps with VoiceOver/TalkBack** and record real observations. Do not write about features from memory.

## 6. Assumptions for the open questions in Topic Requirements

| Question | Shared assumption |
|---|---|
| Q1 (language) | The interface is in English, as stated in the brief. Vietnamese is out of scope for v1. |
| Q2 (obstacle reliability) | Obstacle data comes only from user reports. The app says clearly when it is unsure and does not promise accuracy. |
| Q3 (data for the association) | Only aggregated, anonymous data, and only with the user's opt-in. |
| Q4 (driver waiting rule) | Out of scope; mentioned only as a recommendation. |
| Q5 (ages, vision levels) | Ages are real from client interview UI (Minh 35, Lan 52, Hải 20, Tuấn 30, Hoa 45). Clinical vision acuity is unmeasured. |
| Q6 (type of service) | A standalone app with its own driver-side view (FR-10), not integrated with Grab or any other platform. |

## 7. Submission requirements from the assignment (apply to everyone)
- Answers for Task 1 to Task 4 are submitted as doc, pdf or txt. **Do not submit images or source code.**
- Submit the supporting documents as well: user personas, user stories, empathy map, usability requirements.
