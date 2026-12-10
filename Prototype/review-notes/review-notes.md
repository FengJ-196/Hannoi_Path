# HanoiPath prototype — review notes

**Date:** 11 December 2026
**Scope:** screens 01, 01a (removed), 01b, 02, 03, 04, 19, 19a (new), 20, 21.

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

- A glyph of the selected transport mode is shown between the heading and the options (walk,
  motorbike taxi, taxi — real image assets).
- The "Current choice" text was removed; the selected option is marked by its border instead.
- Options are selected in place and confirmed with one yellow **Accept** button at the bottom,
  instead of the option itself navigating away.

**Why**

- The glyph is there for cosmetic reasons and so that low-vision users can tell the transport types
  apart visually, without depending on audio.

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
- Options are selected in place and confirmed with one **Confirm pickup point** button.

**Why**

- At this step the rider only needs the name, the location, the distance, and whether there is an
  obstruction or not. The full obstruction detail is presented later in the flow anyway, so it does
  not belong on the choice screen.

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

---

## 7. Screen 20 — Review report

| Before | After |
| --- | --- |
| ![Before](images/before-20-review-report.png) | ![After](images/after-20-review-report.png) |

**Changed**

- The "Anonymous report / Separate from your account and trip history." box was removed.
- The "Aggregate sharing · Off" button was removed (it is now the toggle on screen 19).
- The Cancel button was removed.
- The details typed on screen 19 are shown as their own card, hidden when no details were entered.

**Why**

- The confirmation screen only has to confirm what was written; the setting is made on the form.

---

## 8. Screen 21 — Report received

| Before | After |
| --- | --- |
| ![Before](images/before-21-report-received.png) | ![After](images/after-21-report-received.png) |

**Changed** — the line "The report is separate from your account and trip history." was removed.

**Why** — unnecessary guide text.

---

## 9. Across all screens

All guide text that was generated for the prototype and does not describe an action was removed:
hints, explanations, simulated-data disclaimers and restatements of the heading. What remains is
functional: headings, field labels, option content and buttons.

Screens 19 and 20 in the "after" column were captured with a sample details text entered, so the new
Details field and its card on the review screen are visible.
