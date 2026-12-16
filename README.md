## Personal website

The Home page is generated from `content/cv.yaml`. It shows research interests,
up to three linked research or project entries, education, skills, and awards.
Featured work follows the source order, with research before projects. Research,
experience, and projects are shown as cards on the Work page.

The Home page links to a Coursework page with all courses and directed readings.
Set each course's `name` and `code` under `education[].coursework` in
`content/cv.yaml`; the existing `MATH` and `CISC` codes are placeholders for
the full course numbers. The Home page previews the first four courses, while
the HTML and PDF CVs continue to list all course names.

The Home page links to the CV page below the Awards section. The CV page and
its downloadable PDF use the same `content/cv.yaml` data. The
page is HTML styled to match the site; the PDF is generated using the LaTeX CV
layout. The optional `profile.website` URL appears in both CV headers. Both are
rebuilt when the site is built. PDF generation requires
`pdflatex`, with `fullpage`, `titlesec`, `enumitem`, `hyperref`, `lastpage`,
`fancyhdr`, and English `babel` installed. Restart the development server after
editing CV data to regenerate the PDF.

To explicitly update a local LaTeX source file as well as regenerate the PDF:

```sh
npm run generate:cv -- --sync-tex /absolute/path/to/cv.tex
```

This overwrites the specified file. Normal builds do not modify files outside the
repository.

Write the Home page's About Me section in `content/main.md`. It is rendered
immediately below the banner and above Research interests.

Work entries may include an optional `link` pointing to a detail page in
`content/work/` or an external HTTP(S) page. Linked Work and featured cards
are clickable; entries without a link are not. A local link such as `/work/gsp`
uses `content/work/gsp.md`, and detail pages return to the page they were
opened from (Home or Work). External links open in a new tab. External project
links also appear in the HTML and PDF CVs.

Work entries and awards can include an optional `image` path relative to
`src/images/` and an `image_alt` description. For example,
`image: "knotml/knotml.png"` refers to `src/images/knotml/knotml.png`. The build
bundles images referenced by entries in `content/cv.yaml` and displays them on
their cards without linking the images separately.

Blog posts are Markdown files in `content/posts/`; Work detail pages are
Markdown files in `content/work/`. Blog cards link to their posts. Either may begin with YAML frontmatter
containing `date` and `tags`, followed by the Markdown content. For example:

```markdown
---
date: "2026-12-14"
tags: ["Research"]
---

# Post title

Write the post here.
```

`npm start`, `npm test`, and `npm run build` generate the app's content module
from the CV and posts before running. The source Markdown files are not copied
into the deployed site's `public` directory.

## Commands

- `npm start` starts the local development server.
- `npm test -- --watchAll=false` runs the tests once.
- `npm run build` creates the production site in `build/`.

The GitHub Pages workflow deploys the production build when changes are pushed
to `main`.
