# HanoiPath report coverage

**Historical comparison.** The counts, page locations and PDF hash below apply to the earlier export. The revised report has different wording, tables and pagination. The original text comparison has not been repeated for this revision.

The comparison covers the 13 current written assignment files listed in [the input inventory](verification/inputs.csv). It uses the Exercise 1 and Exercise 2 redo folders and the Exercise 3 written submission. Earlier PDF versions, presentation materials, the full simulated interview transcript and peer-review records are outside this comparison.

## What was checked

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

## Interpretation

The checks establish coverage of the listed material. They do not prove the truth of the original claims, resolve differences between design versions, or establish that the sources constitute every submission ever made. The study used simulated stakeholder accounts. The older 15-screen review and the 12-page rider sitemap describe different stages. The proposed pilot measures are not user-test results.

Verified PDF SHA-256: `1a2a48d24e5fd0e344262b19499578b2501b2286152fb0a8b2e720378864c5c0`
