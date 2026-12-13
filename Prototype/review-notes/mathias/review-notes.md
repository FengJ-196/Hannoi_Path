# HanoiPath booking flow — Mathias’s review notes

**Date** · 12 December 2026  
**Before** · Main, commit `0ab662e`  
**After** · Mathias’s booking branch, commit `62171dc`

This visual review covers screens 05, 06, and 07, plus the result sheets that replace screens 07a and 08. Both versions use the same demo destination, taxi, and pickup. The screenshots show the full phone frame. Audio, vibration, and device TalkBack behavior still need a hands-on check.

---

## 1. Screen 05 — Trip sharing

| Before · Main | After · Mathias |
| --- | --- |
| ![Trip sharing with privacy on by default](images/before-05-sharing.png) | ![For the driver with the private option selected](images/after-05-sharing.png) |

**Changed**

- Main shows a preset pickup note above a sharing switch. Mathias puts two radio options first and adds an empty, optional driver note underneath.
- The second option says “Share it after a driver accepts.” The rider can read that timing before choosing it.

**Why it matters**

The rider can compare both privacy choices while keeping their status private. The blank note also changes what the driver receives by default. Main’s request to say their name and plate is gone from this field.

### With sharing enabled

| Before · Main | After · Mathias |
| --- | --- |
| ![Sharing switch on](images/before-05-enabled.png) | ![Share after acceptance selected](images/after-05-enabled.png) |

---

## 2. Screen 06 — Review ride

| Before · Main | After · Mathias |
| --- | --- |
| ![Ride details with Edit and Listen to summary](images/before-06-review.png) | ![Ride details grouped under Your trip and For the driver](images/after-06-review.png) |

**Changed**

- Mathias groups destination, transport, and pickup under “Your trip.” Vision status and the note sit together under “For the driver.” Each row has an underlined “Change” action.
- The destination still shows its entrance, and the pickup still shows its walking distance. Both rows omit the street addresses shown on main.
- “Book ride” is the only bottom action. Main also offers “Listen to summary.”

**Why it matters**

Grouping makes it easier to find what the driver will see. For QC, check whether a rider can distinguish similar pickup names without the address and verify the whole booking by ear without the summary button.

### Editing the driver note

| Before · Main | After · Mathias |
| --- | --- |
| ![Inline pickup note editor with Save and Cancel](images/before-06-edit-note.png) | ![Driver preferences form opened from the review note row](images/after-06-edit-note.png) |

Main keeps the ride summary visible during editing. Mathias returns the rider to the driver-preferences form, where both the note and the privacy choice are editable.

---

## 3. Screen 07 — Waiting for a driver

| Before · Main | After · Mathias |
| --- | --- |
| ![Ride not booked yet with Check status](images/before-07-pending.png) | ![Finding a driver with pickup distance and Cancel request](images/after-07-pending.png) |

**Changed**

Mathias replaces “Ride not booked yet” with a spinner and “Finding a driver.” A vehicle tag and pickup card show the taxi, meeting point, and walking distance. “Cancel request” takes the place of “Check status.”

**Why it matters**

The distance is visible while the rider waits. The bottom button now cancels the request, so a rider accustomed to using it for a status update would trigger a different action.

---

## 4. Screen 07a — No driver available

| Before · Main | After · Mathias |
| --- | --- |
| ![Ride not booked with Review ride details](images/before-07a-no-driver.png) | ![No driver available yet sheet with three actions](images/after-07a-no-driver.png) |

**Changed**

On main, the booking service reports a failed request and the rider can review the details. Mathias uses a sheet over screen 07. It says the request is still active and offers “Keep searching,” “Change details,” and “Cancel trip.”

**Why it matters**

These are different booking outcomes. A QC walkthrough should check whether the rider understands that choosing “Keep searching” retains the request. The after image uses the prototype’s “No driver after 5 minutes” simulation control.

### After Keep searching

| Before · Main | After · Mathias |
| --- | --- |
| ![Main waiting screen for reference](images/before-07a-keep-searching.png) | ![Finding a driver after dismissing the no-driver sheet](images/after-07a-keep-searching.png) |

The Mathias image shows the result of choosing “Keep searching.” Main’s original waiting screen is included for visual reference.

---

## 5. Screen 08 — Booking confirmed

| Before · Main | After · Mathias |
| --- | --- |
| ![Booking confirmed page with meeting landmark](images/before-08-booked.png) | ![Ride booked sheet with walking guidance and Close](images/after-08-booked.png) |

**Changed**

Main gives the pickup landmark on a separate confirmation page. Mathias opens a “Ride booked” sheet with the pickup name, walking distance, and a message that the driver will call. Both offer “Start walking guidance.”

**Why it matters**

The distance helps the rider judge the walk. The landmark on main helps them recognize where to stop. Check whether the pickup name alone gives enough information to identify the meeting point.

### After Close

| Before · Main | After · Mathias |
| --- | --- |
| ![Main confirmation page for reference](images/before-08-dismissed.png) | ![Persistent Ride booked state after Close](images/after-08-dismissed.png) |

Closing the sheet leaves “Ride booked,” the pickup card, and “Start walking guidance” on screen 07. Main’s confirmation page is repeated for reference because it has no dismissal step.
