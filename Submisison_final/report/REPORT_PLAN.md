# HanoiPath report

Open the `document` directory as the LaTeX project. The main file is `Report.tex`. The compiled copy is `Report.pdf`. Figures and bibliography records live in this folder, so building the document requires no access to the other course repository.

## Build

From the document directory on this workstation, run `./build.ps1 -Offline` in PowerShell. The ignored build directory contains a local Tectonic cache. For the first build after extracting the distribution ZIP, run `./build.ps1` without the offline flag to populate the cache.

For a standard TeX distribution with Latin Modern, T5 support and TikZ, set the root document to `Report.tex` and run pdfLaTeX, BibTeX on `Report`, then pdfLaTeX twice. In Overleaf upload the contents of the document directory and select Report.tex as the main file. The verified local engine is Tectonic.

## Editing the report

The body flows continuously. Chapter and section commands reserve space for their opening lines. Long tables repeat their column headings across page breaks. The figure captions in Chapter 5 contain the decision checks, and Chapter 6 places the storyboard artwork in the journey table. Use the table of contents and the appendix index to navigate the report.

- Update the cover in includes/course-info.tex, teacher-info.tex and document-header.tex.
- Edit the nine chapters, abstract and appendices under content/. The comments beginning with “Source” refer to the document keys in COVERAGE.md.
- Review the input map in SOURCES.md. The CSV files in verification/ describe this exact build. They must be updated if the inputs or PDF change.
- Keep the nine supporting files beside the report directory. The older archives are previous drafts.

## Before submission

Confirm the course code, department, date, section, semester, instructor and roster. Complete the individual workload record and verify the prototype link. Review the difference in boarding order described in Chapter 6 with the team. The editable project archive contains the report and supporting documents only.
