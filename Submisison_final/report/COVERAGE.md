# HanoiPath report coverage

## Current report

[Report.pdf](document/Report.pdf) has eight chapters and two appendices. The [current file inventory](verification/current-report-files.csv) contains the 46 files in the editable report package, including the matching PDF and 22 linked PNGs. All 34 cross-references resolve and all 15 bibliography entries are cited. The PDF has 57 pages.

PDF SHA-256 — `2ad87ceff7839ec45d74976825359959c506b9f67c9ad97400a4f86ececa04d6`

- Chapter 5 shows the overview on PDF page 35 and six editable flow diagrams on pages 36–41. Section 6.2 shows the booking and verification wireframes on page 43. The diagrams and wireframes use TikZ.
- Chapter 7 presents the interaction, feedback and simulation boundaries. The proposed study follows in Chapter 8. Appendix A gives the processes and products of ten tasks on pages 51–55.
- The [source inventory](verification/inputs.csv) identifies the course materials. All 13 source hashes and nine supporting file hashes were checked. The source files remain separate from the proposed design described in the report.
- See [the chapter map](SOURCES.md) for scope. The report is a synthesis. The team’s design history and version-specific review tables are excluded. The previous line-by-line comparison does not apply to this PDF.

## Historical verification records

The files `working-report-text.csv`, `content.csv`, `figures.csv` and `excluded.csv` describe previous builds. Their page references and text counts are historical.

### Prior working report

The [archived text comparison](verification/working-report-text.csv) maps the same 892 source units to the revised PDF. Nine entries were updated. The three cells about distance and gate access now map to one paragraph following Table 4.4. Earlier proposals for gate conditions and manual report correction remain in the assignment record. Chapter 7 explains the revised approach without provisional prototype screenshots.

This check matched normalised wording after removing running headers and footers. It verifies text presence only. The earlier figures, comparison counts and checksum below refer to the previous compilation.

Working PDF SHA-256 — `a8f5dd6f3750f068458af4d975fc980c4c4c0d84e8cfaf8c85eb6eea15d14a3a`

### Earlier assignment compilation

The comparison covers the 13 current written assignment files listed in [the input inventory](verification/inputs.csv). It uses the Exercise 1 and Exercise 2 redo folders and the Exercise 3 written submission. Earlier PDF versions, presentation materials, the full simulated interview transcript and peer-review records are outside this comparison.

### What was checked

| Source | Body paragraphs | Nonempty table cells | Direct text matches | Adapted matches | Unmatched |
|---|---:|---:|---:|---:|---:|
| M · Master assignment report | 53 | 462 | 509 | 6 | 0 |
| U · Usability requirements | 29 | 109 | 125 | 13 | 0 |
| T · Hierarchical task analysis | 146 | 0 | 136 | 10 | 0 |
| D · Mobile UI principles and design review | 5 | 88 | 93 | 0 | 0 |
| **Total** | **233** | **659** | **863** | **29** | **0** |

[Text comparison](verification/content.csv) records each source passage, its checked wording and the physical PDF page. Physical page 7 is printed page 1. Source keys combine the source letter and the zero-based position of the paragraph or table in the Word body. For tables, r and c denote the one-based row and column.

The abstract summarises the full assignment sequence. The usability executive summary is now represented in Chapter 1, including the study targets in section 1.6. The comparison used text extracted from the compiled PDF. It normalised Unicode, case, punctuation, whitespace and line wrapping, preserving letters and digits and distinguishing the two inequality signs. Merged table cells were counted once. The check also compared the sequence of cells after the table captions and the order of the task steps in Appendix A. The ten task goals use the label “Goal” instead of “0”. Other adaptations include updated section and figure references, a citation, the rewritten overview of the original brief and study scope and wording around the airport example and mandatory criteria. Short labels can occur more than once. Page locations are matching occurrences, not unique identifiers.

[Excluded items](verification/excluded.csv) lists 91 headings or repeated structural labels and 15 title, template or administrative elements. Empty cells and empty paragraphs were excluded. The check does not cover document metadata, revision history, hyperlinks as interactive objects or text inside images.

[Figure inventory](verification/figures.csv) records the 35 PNG assets in the report, including all 18 from the Exercise 1 master report. The decoded RGB pixels and dimensions of every asset matched the corresponding embedded PDF image. Transparency and final display scaling are outside that pixel comparison. The simplified route diagram is drawn in TikZ.

The nine files in `Supporting_Documents` are byte-for-byte copies. Their original and copied hashes are in the input inventory. This is how the package preserves all persona and empathy-map details, six user flows, four scenarios, the sitemap, the complete wireframe set, both storyboards and both journey maps. The main text uses selected examples from these nine files.

### Interpretation

The checks establish coverage of the listed material. They do not prove the truth of the original claims, resolve differences between design versions, or establish that the sources constitute every submission ever made. The study used simulated stakeholder accounts. The older 15-screen review and the 12-page rider sitemap describe different stages. The proposed pilot measures are not user-test results.

Verified PDF SHA-256: `1a2a48d24e5fd0e344262b19499578b2501b2286152fb0a8b2e720378864c5c0`
