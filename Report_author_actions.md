# HanoiPath submission checklist for Team Mixtures

This checklist accompanies the [revised report](Submisison_final/report/document/Report.pdf). Page numbers below are printed page numbers. Add six for the PDF viewer. The cover already includes the course, class, semester, instructor and four members.

## Resolve before submission

### 1. Identify the interactive build

- [ ] Supply the viewing URL, version or revision, and date for the build the examiner will use. Open it while signed out and check that the walking and booking examples work. Add the tested link at the start of [Chapter 7, p. 38](Submisison_final/report/document/content/Chapter7.tex#L5). The Figma link in supporting document 07 is for the wireframes.
- [ ] Confirm which interface is authoritative. The revised text follows the [twelve-page rider demonstration](Prototype/SITEMAP.md) for behaviour and labels the existing version 2 captures separately. If the hosted build differs, reconcile the walkthroughs and screenshots before export.
- [ ] Provide the mock-up and prototype access required by the [submission brief](Submisison_final/AssignmentDetails.md#L2). Keep implementation source code and video files out of the archive. If including a demo video, submit its link in a TXT file.

### 2. Decide how to handle the boarding sequence

[Section 6.3.1, p. 32](Submisison_final/report/document/content/Chapter6.tex#L55) and [Chapter 9, p. 49](Submisison_final/report/document/content/Chapter9.tex) identify the central design issue. The local demo requires the presenter to select “Driver confirms rider aboard” before the rider can reject a mismatch. The report now discloses the limitation.

- [ ] If the prototype can still change, make rejection available while waiting. Present a plate that differs by one digit. Verify that the rider can reject it before boarding, the booking stays active and the ride does not start. Capture that sequence and update supporting documents 06, 07 and 09 where applicable.
- [ ] If the prototype is frozen, keep the limitation in the report. Show where the controls actually become available in the demonstration. A spoken comparison alone does not establish that the rider can register a rejection.
- [ ] Confirm that [FR-09, p. 25](Submisison_final/report/document/content/Chapter4.tex#L236) matches the intended policy. The revision follows the local sharing switch and Lan’s cinema journey. Sharing starts off, requires explicit consent for one ride, and becomes visible to the driver after acceptance. A neutral request for a spoken introduction is a separate proposed feature.

### 3. Complete the individual workload record

The [brief requires a detailed workload for each member](Submisison_final/AssignmentDetails.md#L6). Copy this table into a separate submission file or an appendix. Add one row per contribution and use actual responsibilities. Include hours or percentages only if the team has agreed on them.

| Member | Student ID | Specific contribution | Deliverable and evidence location | Reviewer |
|---|---|---|---|---|
| Pham Thanh Phong | 20235987 | | | |
| Cao Van Dong | 20235911 | | | |
| Nguyen Ngoc Minh Hieu | 20235933 | | | |
| Ngo Duy An | 20235883 | | | |

## Screenshots to obtain from the selected build

Use the same theme and phone size for each sequence. Wait for temporary speech overlays to clear. Use fictional booking details. Where a capture illustrates a different version, keep its version visible in the caption.

| Priority and location | Capture | What the reader should be able to verify |
|---|---|---|
| High · [Figure 7.1, p. 38](Submisison_final/report/document/content/Chapter7.tex#L19) | Gate list, waiting screen and driver decision screen | Which approach conditions are available, where Call and Replay appear, and when No becomes available. The local gate list shows meeting side and distance. The current figure also shows approach conditions. |
| High · [Figure 7.2, p. 39](Submisison_final/report/document/content/Chapter7.tex#L59) | Blocked path, privacy text, Skip and Submit, then the detour after Skip | The existing blue “Replaying audio…” overlay obscures the privacy text. The Cổng Parabol editor and the prepared D9–D8 report are different examples. If only the prepared report is available, keep editing as a proposed capability. |
| Recommended · [§7.1, p. 38](Submisison_final/report/document/content/Chapter7.tex#L28) | Sharing off, explicit opt-in, and a fresh booking | Only this ride uses the permission. Show a neutral note editor only if the submitted build has one. |
| Recommended · [§7.2, p. 39](Submisison_final/report/document/content/Chapter7.tex#L44) | Walking cue with Repeat, warning and next direction | A missed cue can be recovered and both report choices preserve guidance. |

Use one booked plate throughout a single walkthrough. The existing version 2 image ends in 42 and the [local motorbike example](Prototype/assets/trip.js#L318) ends in 45. The intended mismatch in task T9 uses 42 versus 47. Label separate test cases clearly.

## Evidence to confirm or qualify

- [ ] **Accessibility, [Tables 8.2–8.3, pp. 42–43](Submisison_final/report/document/content/Chapter8.tex#L53).** The seven existing ratios are for the original light theme. For the submitted theme, record foreground and background colours, measured contrast, control dimensions and units, enlarged-text wrapping, and whether state changes remain clear without colour. Record which speech, notification, vibration and one-handed checks were actually run. Leave untested items as proposed checks.
- [ ] **Source details, [§4.1](Submisison_final/report/document/content/Chapter4.tex#L7) and [§8.1](Submisison_final/report/document/content/Chapter8.tex#L5).** Identify the retrievable record for the 31 simulated interview turns. Confirm the titles, editions and page references of the lecture and accessibility materials cited by the earlier reviewers. The current cover says User Interface and User Experience, while the [course brief entry](Submisison_final/report/document/Refs/references.bib#L1) names Human–Computer Interaction. Verify the issuing course before changing the source attribution.
- [ ] **Proposed study, [§8.4.3–8.4.4, pp. 47–48](Submisison_final/report/document/content/Chapter8.tex#L252).** If the team has agreed on a pilot size and recruitment plan, give the rationale and device coverage. Only add participant results if a study actually took place. Table 8.7 lists the evidence each trial would require.

## Final packaging

Rebuild the PDF after any author changes. Include the matching editable LaTeX project and PDF, the nine [supporting documents](Submisison_final/Supporting_Documents), the workload record and access to the selected build. Keep this checklist and the earlier review outside the submission. The older [coverage comparison](Submisison_final/report/COVERAGE.md) describes a previous export and cannot certify the revised wording or page locations.
