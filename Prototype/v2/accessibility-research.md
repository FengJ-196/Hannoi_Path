# HanoiPath V2 accessibility research

13 December 2026 · Review of product documentation, published research, the [Hanoi stakeholder interviews](../../Offical_Topic/topic.md) and the [Direction B prototype](index.html).

**Keep Direction B and test the journey with the display out of view.** The main text pairs have high contrast. The next design questions are whether riders can locate the action under magnification, recognize a route landmark and hear a warning once while using a screen reader.

## What travelers use

In an online reading survey of 133 adults with low vision, 46% preferred light text on a dark background and 14% expressed no preference. The sample comprised experienced digital readers. In another study, all 45 participants with low vision used enlarged text on their phones. These findings support independent choices for theme and text size. Outdoor navigation in Hanoi needs its own evaluation. [Digital reading survey](https://pmc.ncbi.nlm.nih.gov/articles/PMC7172011/) · [Mobile software aids for people with low vision](https://link.springer.com/article/10.1007/s11042-023-16639-5)

Interviews with 11 people with visual impairments in the Netherlands highlighted hearing for orientation. Crowds, weather and familiarity influenced which cues people used. In Hanoi, interviewees described keeping traffic audible and recognizing places by sounds, turns and slopes. Keep spoken cues short and let riders request more detail. [Wayfinding study](https://pubmed.ncbi.nlm.nih.gov/41594734/) · [Hanoi findings H2 and H7](../../Offical_Topic/topic.md)

## Four product patterns

| Product | Documented behavior | Application to HanoiPath |
|---|---|---|
| [WeWALK](https://support.wewalk.io/en/article/what-do-i-get-access-to-with-a-wewalk-subscription-2/) | Offers high contrast, adjustable type and several ways to express direction. | Preserve system text scaling and theme choice. Compare relative directions with clock directions in a controlled test. |
| [Google Maps](https://support.google.com/accessibility/answer/6396990?co=GENIE.Platform%3DAndroid&hl=en) | Detailed walking guidance can announce the distance to an upcoming turn. | Distinguish “In 20 metres, turn left” from “Turn left now. Then walk 60 metres.” |
| [Apple Maps with VoiceOver](https://support.apple.com/en-by/guide/iphone/iphe4ee74be8/27/ios/27) | Sound and haptics help orient a walker toward the starting point. | Try a brief optional vibration when guidance pauses. Keep the reason readable and replayable. |
| [Uber](https://help.uber.com/en/driving-and-delivering/article/pickup-preferences?nodeId=79da7e22-af70-4634-9dda-d41320d2e6a7) | Riders can request a call or other arrival signal in supported markets. | Let the rider preview a request for this trip, such as “Please call and say your name and plate number.” Keep disclosure optional, reflecting H4 and H8. |

## Color and visual style

I calculated these ratios from the solid colors in [direction2.css](direction2.css) using WCAG relative luminance. WCAG 2.2 AA specifies 4.5:1 for ordinary text and 3:1 for large text. Essential visual cues identifying controls and their states generally need 3:1 against adjacent colors. [Text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| V2 use | Foreground and background | Contrast |
|---|---|---:|
| Main text | #0B1736 on #FFFFFF | 17.65:1 |
| Primary button label | #0B1736 on #FFD43B | 12.38:1 |
| Secondary text | #384A67 on #FFFFFF | 8.96:1 |
| Walking details in dark mode | #FFFFFF on #101F3D | 16.34:1 |
| Stop instruction | #FFFFFF on #A62222 | 7.31:1 |
| Completion message | #FFFFFF on #12613D | 7.49:1 |
| Yellow button edge on white | #FFD43B against #FFFFFF | 1.43:1 |

The label on the yellow button is highly legible by contrast. Its perimeter is harder to distinguish on white. Test a 2 px navy outline in light mode. WCAG allows other identifying cues to establish that an element is a button. The edge measurement alone cannot determine compliance.

Keep Be Vietnam Pro, sentence case, large direction symbols and left-aligned details. Use centered text for brief commands. Aim for 1.5 line spacing in longer text. Retain the full-width 70 CSS pixel primary action and 52 pixel minimum header controls. Check text enlargement to 200% and reflow at 320 CSS pixels separately. [RNIB app guidelines](https://media.rnib.org.uk/documents/App_Guidelines.pdf#page=10) · [WCAG resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## Priorities for the next evaluation

1. **Verify speech and focus on real phones.** Use TalkBack with Chrome and VoiceOver with Safari. Trigger a blockage during playback, decline the detour and replay the warning. Record duplicate or missed announcements, where focus lands and whether the rider can tell guidance is paused. Check the pronunciation of Hồ Tiền and Cổng Trần Đại Nghĩa. The [shared speech function](../assets/trip.js) sets the utterance language to English. [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
2. **Make spoken commands match visible labels.** The [voice toggle](walking.html) displays “Voice on” or “Voice off” while its accessible name is “Automatic voice guidance.” Try a stable “Voice guidance” label, a visible state indicator and a programmatic pressed state. Test activation by saying the visible label. [W3C Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
3. **Test the two sides of the same gate.** Ask riders to identify which pickup has a reported blockage and which has unknown conditions. Compare putting “Street side” or “Inside gate” immediately after the gate name with the current order. Record wrong selections, replays and requests for help.
4. **Validate landmarks with local travelers.** Ask how someone would recognize the “library corner” without seeing the building. Record a specific, repeatable sound or tactile feature only after local verification. Use the fictional D8 route for simulation.

The contrast calculations cover selected color pairs. Product documentation describes available features. Usability outcomes for HanoiPath require participant testing.
