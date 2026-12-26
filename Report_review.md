# HanoiPath final report review

I reviewed the [LaTeX project](Submisison_final/report/document/Report.tex), all 61 pages of the [submitted PDF](Submisison_final/report/document/Report.pdf), the [submission brief](Submisison_final/AssignmentDetails.md), the project outline and relevant supporting materials. Page references below use the numbers printed in the report. Add six to find the corresponding PDF page in a viewer.

**Start with the prototype version and the pickup sequence.** The report gives a convincing reason for letting a rider reject a mismatch before boarding. The local demonstration delays that decision until the driver says the rider is aboard. This changes what the team can claim to have demonstrated.

## 1. Complete the submission

- **Cover.** Class, semester, instructor and all four student rows are blank in the PDF. Complete [course-info.tex, lines 5–9](Submisison_final/report/document/includes/course-info.tex#L5), [teacher-info.tex, line 4](Submisison_final/report/document/includes/teacher-info.tex#L4) and [document-header.tex, lines 49–59](Submisison_final/report/document/includes/document-header.tex#L49). Confirm the course code and roster.
- **Individual workload.** The [brief, line 6](Submisison_final/AssignmentDetails.md#L6) requires detailed work for each member. I found no completed record in the report or the final folder. Add a table to an appendix or a separate file. Give each contribution its own row with the member's name and ID, specific work, deliverable, evidence location and reviewer. The [project outline](Submisison_final/HanoiPath_Final_Report_Outline.docx) recommends hours or percentages only if the team agreed on them.
- **Prototype access.** [Chapter 7, line 5](Submisison_final/report/document/content/Chapter7.tex#L5) cites [bibliography entry 5](Submisison_final/report/document/Refs/references.bib#L71), which gives a version but no viewing link. Supporting document 07 links to Figma wireframes. Add a tested link to the interactive build, its date or revision, and brief instructions for triggering the blocked path and driver arrival. Check access while signed out. The brief excludes source code from the archive.

## 2. Align the design, screenshots and demonstration

### Vehicle verification — pp. 32–38

[Section 6.3.1](Submisison_final/report/document/content/Chapter6.tex#L55) already identifies the ordering problem. [Table 6.2](Submisison_final/report/document/content/Chapter6.tex#L135) describes a spoken comparison before boarding and a formal Yes afterwards. [Section 7.2](Submisison_final/report/document/content/Chapter7.tex#L19) calls the driver's event “one check,” which obscures what it means. [Screen 11](Prototype/screens/11-driver-arrived.html#L38) displays the plate and offers a call. The presenter selects “Driver confirms rider aboard” to unlock [screen 11a](Prototype/screens/11a-driver-check.html#L29), where the rider can reject the match.

**Suggested replacement for the opening of §7.2 if this is the submitted build**

> While waiting, the rider can hear the booked name and plate and call the driver. The prototype enables the rider’s Yes and No controls only after the presenter selects “Driver confirms rider aboard.” A rider can therefore compare details before boarding but cannot register a rejection at that point. In the next revision, both parties should be able to reject a mismatch while the rider is still waiting. Boarding should be a separate step after both checks succeed.

Use [T9](Submisison_final/report/document/content/TaskAnalysis.tex#L211) as the acceptance test. The scenario uses a booked plate ending in 42 and a conflicting plate ending in 47. The [local motorbike example](Prototype/assets/trip.js#L318) uses 45 for the booked plate. State which example the trial uses and have the driver give a different ending. The rider should be able to reject it without a boarding event. Verify that the booking remains active, the pairing stays unconfirmed and the ride never starts. Mention this unresolved issue in Chapter 9.

### Which build does Chapter 7 document?

The [source inventory](Submisison_final/report/SOURCES.md) names `Prototype_ver2` and `output/ver2-shots`. I found `Prototype/` in this checkout, so the differences below need a version check. If the submitted demo is a different build, link that build and keep the figures that match it.

| Location | What the report shows | What the local prototype offers | Suggested refinement |
|---|---|---|---|
| [Figure 7.1, left](Submisison_final/report/document/content/Chapter7.tex#L5) | Level, busy and unknown approaches | [Screen 04](Prototype/screens/04-pickup.html#L39) groups gate, meeting side and distance. It lacks the condition labels in the capture. | Label the richer design as a proposal if it is absent from the demo. A short distance alone cannot demonstrate UG-03. |
| [Figure 7.1, right](Submisison_final/report/document/content/Chapter7.tex#L15) | Replay, Call, No and Yes on one screen | [Screen 11](Prototype/screens/11-driver-arrived.html#L29) offers Call. [Screen 11a](Prototype/screens/11a-driver-check.html#L29) offers Yes and No. | Show both states in order. Distinguish automatic speech on entry from a dedicated replay button. |
| [Figure 7.2](Submisison_final/report/document/content/Chapter7.tex#L30) | Editable obstacle type and location at Cổng Parabol | [Screen 09](Prototype/screens/09-walking.html#L52) offers Skip or Submit for a prepared report on the D9–D8 walk. Both choices reroute. | Separate S4’s proposed correction from the two choices demonstrated. The screenshot also has a blue “Replaying audio…” overlay covering the privacy text. Recapture it when the overlay clears. |

The [abstract](Submisison_final/report/document/content/Abstract.tex#L23) promises two walkthroughs. Give Chapter 7 two short numbered sequences, each with an initial state, action, feedback, recovery and end state. For Minh, follow D9 → D8 → missed cue → Repeat → blockage → Skip → detour → arrival. For Lan, follow cinema search → transport → gate → review → booking response → waiting → mismatch → return to waiting. Show what happens on a successful match in a separate branch.

## 3. Make the proposed evaluation executable

[Section 8.4](Submisison_final/report/document/content/Chapter8.tex#L148) correctly identifies the targets as provisional. The missing detail is what each trial can establish using the available build. Add a column to [Table 8.6](Submisison_final/report/document/content/Chapter8.tex#L256) for the test setup or additional evidence required.

| Trial | What the evaluator can observe | What needs separate evidence |
|---|---|---|
| S1 · Book | Which pickup, service and destination the rider reviews, and whether the rider understands the sharing switch | The neutral driver message in [T3](Submisison_final/report/document/content/TaskAnalysis.tex#L58) has no editor on the local [Review ride screen](Prototype/screens/06-review-ride.html#L18). Use a matching mock-up for that task and a test service log to count requests and inspect shared fields. |
| S2 · Walk | Whether the rider finds Repeat and understands the blocked-path warning | The browser demonstrates a campus detour. The proposed 180-second target assumes a controlled 120 m walk. State the route, when timing starts and stops, and how the evaluator records phone use during walking. |
| S3 · Verify | Whether the rider distinguishes a match from a mismatch, and whether the controls are available in time | If rejection is unavailable before boarding, record a design limitation. Separate this from a participant approving an incorrect vehicle. Specify who plays the driver and what they say in both trials. |
| S4 · Report | Whether the rider can decline, understands the feedback and retains guidance | [Screen 09 explicitly simulates submission](Prototype/screens/09-walking.html#L69). A success message cannot prove that Hoa’s count increased or that skipping left no stored record. Use an instrumented test service or mark those checks unevaluated. |

In [§8.4.3](Submisison_final/report/document/content/Chapter8.tex#L241), specify the proposed pilot size and rationale, recruitment criteria, device coverage, assistance rules and stopping conditions. Carry forward [§3.8’s instruction](Submisison_final/report/document/content/Chapter3.tex#L290) to alternate matched and mismatched trials. Keep the distinction between waiting, rejecting and falsely approving a match.

## 4. Tighten evidence and accessibility claims

- **Privacy, pp. 24–25 and 36.** [UG-04 and FR-09](Submisison_final/report/document/content/Chapter4.tex#L200) say vision status stays private. [Lan’s cinema journey](Submisison_final/report/document/content/Chapter6.tex#L114) permits explicit disclosure. Define the exception once and apply it throughout. Suggested wording for the current [sharing switch](Prototype/talkback-demo.js#L240) follows.

  > Each new booking starts with vision sharing off. The rider may explicitly share vision status for this ride only. The driver sees it after accepting the ride. Display preferences and a request for a spoken introduction do not grant permission to share vision status.

- **Browser checks, p. 44.** [§8.3](Submisison_final/report/document/content/Chapter8.tex#L142) attributes 52 passing checks to design-session notes. I could not locate the cited session record in this checkout. Add the run date, build, browser, test summary and a retrievable evidence location. If the count belongs to a previous build, identify that build. The before-and-after reach comparison in Figure 8.1 is worth keeping.
- **Contrast, pp. 42–43.** I recalculated the seven ratios in [Table 8.3](Submisison_final/report/document/content/Chapter8.tex#L105). All match the listed colours to two decimals. Qualify the “all” claim in [§8.1.3](Submisison_final/report/document/content/Chapter8.tex#L88) by separating the six text pairs from the 5.99:1 outline. Replace the inherited “Section 4” in [Table 8.2](Submisison_final/report/document/content/Chapter8.tex#L64) with a reference to Table 8.3. Add measurements for the high-contrast screens shown in Chapter 7, including action sizes and the non-colour cues for a warning. Record what was actually checked for speech, vibration and notification timing.
- **Evidence labels, pp. 10, 16 and 46.** [Table 2.3](Submisison_final/report/document/content/Chapter2.tex#L181) introduces a Grab web-form observation after a mobile walkthrough. Give the web check a source and method or label it a potential failure. Replace “Participants did not request” in [§3.5](Submisison_final/report/document/content/Chapter3.tex#L159) with “The simulated interview did not specify a tone or vibration pattern.” Use “simulated driver interview” in [§8.4.2](Submisison_final/report/document/content/Chapter8.tex#L236) too.
- **References, pp. 39–43 and 55.** [§8.1.1](Submisison_final/report/document/content/Chapter8.tex#L15) still directs readers to an unavailable evaluation file. Replace that instruction with the scope limitation and a reference to §8.4. Identify the course lectures and the RNIB, Apple, Android and W3C guidance behind the review in the bibliography, or attribute them explicitly as sources cited by the earlier team review. Identify where the numbered simulated interview turns can be checked.

## 5. Improve the final read

- Keep the scenario-to-task mapping in Table 5.1 and the ten detailed task plans. They let a reader follow a decision from a user story to an observable outcome. In [§5.4](Submisison_final/report/document/content/Chapter5.tex#L66), make the agreement concrete. For example, “Hải waits inside Gate A beside the security booth. Tuấn repeats the location and agrees to come to him.” Label any new dialogue as scenario wording.
- The timing and satisfaction targets appear in [§1.6](Submisison_final/report/document/content/Chapter1.tex#L158), [Table 2.4](Submisison_final/report/document/content/Chapter2.tex#L223) and [Table 8.5](Submisison_final/report/document/content/Chapter8.tex#L228). Keep the full numbers in one place and cross-reference them elsewhere. Preserve the original assignment evidence when consolidating.
- [Chapter 9](Submisison_final/report/document/content/Chapter9.tex#L15) repeats the pilot procedure. Use the space for one observed improvement, the most consequential unresolved issue and the next test. Suggested closing paragraph follows.

  > Moving the presenter controls below the phone made all three walking actions visible in the 320 × 568 browser preview. Whether a traveller holding a cane can reach them comfortably remains untested. The next design change is to make rejection available before boarding. A controlled trial should then test whether riders can reject a conflicting plate, recover a missed direction and decline a report without losing guidance.

- In the PDF, Figure 7.2 appears under the Chapter 8 running header on printed p. 39, and Table 9.1 appears under the Appendix A header on p. 48. Keep each illustration with the discussion it supports. Use explicit figure references and inspect the page breaks after revision. The PDF is untagged. Given the audience, prioritise a tagged export or a structured text alternative for the six flowcharts and dense tables.
- Choose one spelling convention for “traveller/traveler” and “colour/color” outside direct quotations and interface labels. Delete “Design the element for easy one hand usage” from [Table 2.2](Submisison_final/report/document/content/Chapter2.tex#L151). The preceding sentence already states the requirement precisely.

This review compares the supplied documents, rendered pages, screenshots and local prototype source. I did not run the browser suite, test native screen readers, verify a hosted build or conduct participant trials.
