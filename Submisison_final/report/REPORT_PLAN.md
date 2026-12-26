# HanoiPath report

Open the `document` directory as the LaTeX project. The main file is `Report.tex`. The compiled copy is `Report.pdf`. Figures and bibliography records live in this folder, so building the document requires no access to the other course repository.

## Build

From the document directory on this workstation, run `./build.ps1 -Offline` in PowerShell. The ignored build directory contains a local Tectonic cache. For the first build after extracting the distribution ZIP, run `./build.ps1` without the offline flag to populate the cache.

For a standard TeX distribution with Latin Modern, T5 support and TikZ, set the root document to `Report.tex` and run pdfLaTeX, BibTeX on `Report`, then pdfLaTeX twice. In Overleaf upload the contents of the document directory and select Report.tex as the main file. The verified local engine is Tectonic.

## Editing the report

Each chapter starts on a fresh page. Section headings stay with their opening lines. Long tables repeat their column headings across page breaks. Chapter 5 pairs flow diagrams with recovery paths, and Chapter 6 places the storyboard artwork in the journey table. Use the table of contents and the appendix index to navigate the report.

- Update the cover in includes/course-info.tex, teacher-info.tex and document-header.tex.
- Edit the eight chapters, abstract and appendices under content/. The study is in content/ParticipantStudy.tex and the shared diagram commands are in includes/user-flows.tex. The comments beginning with “Source” refer to the document keys in COVERAGE.md.
- Review the input map in SOURCES.md. Refresh verification/current-report-files.csv and the current PDF hash in COVERAGE.md after changing the build. See COVERAGE.md for the scope of older comparisons.
- Keep the nine supporting files beside the report directory. The older archives are previous drafts.

## Before submission

Confirm the course code, department, date, section, semester, instructor and roster. Complete the individual workload record and verify the prototype link. Check that the shared prototype uses the agreed meeting side throughout and confirms the PIN before boarding. The editable report archive contains LaTeX, its required figures and bibliography, and the matching PDF. The supporting documents are separate.
