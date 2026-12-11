# HanoiPath prototype — review notes

**Date:** 11 December 2026
**Scope:** screens 01, 01a (removed), 01b, 02, 03, 04, 19, 19a (new), 19b (new), 20 (removed), 21.

**Before** = the prototype as it was first added (commit `588c368`).
**After** = the current working tree.

Screenshots show the phone frame at its real 390 × 715 proportion. The bar at the top of every
screenshot is the TalkBack practice-mode toolbar, not part of the screen itself.

---

## 1. Screen 01 — Search

| Before | After |
| --- | --- |
| ![Before](images/before-01-search.png) | ![After](images/after-01-search.png) |

**Changed**

- The heading now shows only the current location. The question "Where would you like to go?" and the
  "Starting at…" line are gone.
- The destination field is a plain text box. The "Destination" label and the "Places" dropdown inside
  the field were removed.
- The Speak button is larger and sits between the location heading and the text box.
- Speak no longer opens a separate screen. It listens in place and, for the demo, types the
  destination into the text box word by word, with a "Listening…" label and a pulsing outline so the
  state is visible.
- The text box moved to the bottom of the screen, directly above Search.

**Why**

- In the original version the text box sits too high on the screen for one-handed use, and so does
  the voice button. Both are now within thumb reach.
- Voice does not need a screen of its own. It is only another way of typing into the same field, so
  it now behaves like an input method instead of a destination.

### Screen 01a — Speak destination (removed)

![Before](images/before-01a-voice-entry.png)

This screen existed only to host the voice demo. Since voice now types into the search field, the
screen was deleted.

---

## 2. Screen 01b — No destination found

| Before | After |
| --- | --- |
| ![Before](images/before-01b-no-match.png) | ![After](images/after-01b-no-match.png) |

**Changed** — the paragraph "No matching place for "Unknown place". Try Rạp Chiếu phim Quốc gia."
was removed. The screen is now the heading plus the "Edit search" button.

**Why** — guide text generated for the prototype; it restates what the heading already says.

**P.S.** This screen doesn't look right and will be changed later, but for now no other way is being
considered.

---

## 3. Screen 02 — Confirm destination

| Before | After |
| --- | --- |
| ![Before](images/before-02-destination.png) | ![After](images/after-02-destination.png) |

**Changed** — the hint "Choose this place to continue, or edit your search." was removed.

**Why** — unnecessary guide text. The two buttons already say what they do.

---

## 4. Screen 03 — Choose how to go

| Before | After |
| --- | --- |
| ![Before](images/before-03-transport.png) | ![After](images/after-03-transport.png) |

**Changed**

- Each option is a centred card with the transport glyph above its label (walk, motorbike taxi, taxi —
  real image assets), instead of a left-aligned text button.
- The heading is centred and the cards sit directly under it: no bottom-anchored gap above the group
  and only 6 px between cards.
- The "Current choice" text and the selected-card highlight are both gone — nothing is left in a
  chosen-but-not-accepted state.
- Tapping an option chooses that mode and continues straight on — Taxi and Motorbike taxi go to the
  pickup screen, Walk starts the walk. The separate yellow **Accept** button is gone.
- Editing the transport mode from Review ride keeps its extra step: choosing Walk there shows the
  "Walking to the destination will close this ride draft." warning with **Keep ride** /
  **Start walking** instead of moving on.

**Why**

- The glyph is there for cosmetic reasons and so that low-vision users can tell the transport types
  apart visually, without depending on audio. Putting it inside the option makes the picture and the
  name one target rather than a preview that changes as you browse.
- Each option is the whole decision, so tapping it is enough. The Accept button added a second tap
  and a state where a choice was made but not accepted.

---

## 5. Screen 04 — Choose a pickup point

| Before | After |
| --- | --- |
| ![Before](images/before-04-pickup.png) | ![After](images/after-04-pickup.png) |

**Changed**

- The intro paragraph ("From D9… Distances and sidewalk reports are simulated.") and the
  "Nearest pickup" label were removed.
- Each option now shows only the name, the address and the walking distance.
- A blocked pickup point is flagged with a red "Have obstruction" beside the distance, on the same
  line, so the option height does not change.
- The long report text ("A rider reported parked motorbikes blocking the sidewalk…") was removed
  from the option.
- Tapping an option chooses that pickup and continues straight to trip sharing; the separate
  **Confirm pickup point** button is gone.

**Why**

- At this step the rider only needs the name, the location, the distance, and whether there is an
  obstruction or not. The full obstruction detail is presented later in the flow anyway, so it does
  not belong on the choice screen.
- Each option is the whole decision, so tapping it is enough. A confirm button added a second tap and
  a state where a choice was made but not accepted.

---

## 6. Flow change — reporting an obstacle (19 → 19a → 19)

**Before:** the place was typed into a text box by hand, with no way to pick a known location.

**After:** the place is chosen from a list. The text box on screen 19 keeps the chosen value, and the
pin button beside it opens the dedicated location-search screen, **19a — non-blind location search**,
which is built for a rider who is not using TalkBack and can browse and filter a list normally.

Flow:

1. **19 — Report obstacle.** Place text box with a pin button to its right, at the same height.
2. **19a — Choose a location** (non-blind location search). Search box at the top, "Use current
   location" as the first row with a divider, then the known pickup points and places. The list
   filters as you type and does not scroll — the frame grows to fit every option.
3. Tapping a row returns to **19** with the real place name filled in (for example
   "Cổng Trần Đại Nghĩa", never "Use current location").

| 19 before | 19 after | 19a (new) |
| --- | --- | --- |
| ![19 before](images/before-19-report-obstacle.png) | ![19 after](images/after-19-report-obstacle.png) | ![19a](images/after-19a-non-blind-location-search.png) |

**Other changes on 19**

- A **Details** text area was added.
- **Aggregate sharing** moved here from screen 20 and became a real toggle switch (track and thumb,
  `role="switch"`, yellow when on).
- The form no longer scrolls.

**Why**

- The toggle belongs to the form, not to the confirmation screen. On screen 20 it was a button that
  changed a setting after the report had already been written up; now the rider sets it while
  filling in the report.

**Entry point** — the **Report obstacle** buttons on 09, 09a and 09c now open **19b**, the blind path.
Screens 19 and 19a stay as the low-vision form and are opened directly.

---

## 7. Screen 19b — Report obstacle, blind path (new)

![19b](images/after-19b-blind-obstacle-report.png)

**Added** — a reporting screen for a rider who uses TalkBack instead of looking at the screen.

- The location is the rider's current location. It is filled in automatically and read back for
  confirmation. Nothing to type and no list to search.
- One rectangular **Speak** button starts the recording. While it runs, the label reads
  "Listening…", the button pulses, and the caption appears under it word by word.
- The caption card carries both parts of the report: **Voice recording · 0:09** and the auto-generated
  subtitle text below it. Tapping Speak again stops the take early; tapping it a second time re-records.
- **Submit report** sends it and goes straight to the receipt (21). No obstruction type, no blocking
  level, no review step.

**Why**

- FR-11 asks for reporting "by voice or one tap", and the usability requirements document targets a
  median submission time of 20 seconds or less. Screen 19 asks for a place, an obstruction type and
  free-text details, which is the form for a rider who can see the screen.
- The task analysis defines the report itself as only the checked location plus the obstruction. A
  spoken description is that obstruction, and the caption makes the same content readable afterwards —
  for the rider, and for whoever reviews the report.
- The caption is shown as it is produced rather than after the fact, so the rider gets visible and
  spoken feedback that the recording is actually being captured.

**Entry point** — the shared **Report obstacle** action on 09, 09a and 09c opens this screen, and
**Return to guidance** on 21 goes back to the screen the rider reported from. Checked as
09 → 19b → 21 → 09.

---

## 8. Screen 20 — Review report (removed)

![Before](images/before-20-review-report.png)

**Removed** — the review step was deleted from the flow.

- The "Anonymous report / Separate from your account and trip history." box, the "Aggregate sharing ·
  Off" button and the Cancel button were all dropped from the screen before it went.
- Screen 19's primary button is now **Submit report** and goes straight to the receipt (21).
- The route, the `reportedObstacle` value and the README index entry were removed with the file.

**Why**

- The rider had to confirm twice: once on the form and once on the review screen. The review screen
  existed to show what would be shared, but the sharing decision is now a toggle on the form itself.

---

## 9. Screen 21 — Report received

| Before | After |
| --- | --- |
| ![Before](images/before-21-report-received.png) | ![After](images/after-21-report-received.png) |

**Changed**

- The line "The report is separate from your account and trip history." was removed.
- The "Sent anonymously · obstruction · location" card was removed and replaced by a large check
  icon, so the screen is the heading, the icon, and **Return to guidance**.

**Why** — unnecessary guide text, and the rider only needs to know the report went through. The
heading carries the spoken result; the icon gives a low-vision rider the same confirmation without
reading.

---

## 10. Across all screens

All guide text that was generated for the prototype and does not describe an action was removed:
hints, explanations, simulated-data disclaimers and restatements of the heading. What remains is
functional: headings, field labels, option content and buttons.

Screen 19 in the "after" column was captured with a sample details text entered so the new Details
field is visible.
