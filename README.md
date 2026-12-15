## Personal website

The Home page is generated from `content/cv.yaml`. It displays education, skills, and
awards in the same order as the source file. Research, experience, and projects
are shown as cards on the Work page.

The Home page links to the CV page below the Awards section. The CV page and
its downloadable PDF use the same `content/cv.yaml` data. The
page is HTML styled to match the site; the PDF is generated using the LaTeX CV
layout. Both are rebuilt when the site is built. PDF generation requires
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
immediately below the banner and above Education.

Work entries may include an optional `link` property pointing to a detail page
in `content/work/` or an external page. A card displays its `READ MORE` button
only when a link is configured. Work detail pages return to Work; they are kept
separate from Blog posts. A local link such as `/work/gsp` uses
`content/work/gsp.md`; external links must use HTTP or HTTPS.

Set an optional `title_link` on a Work entry to link its title to an external
HTTP(S) page, such as a GitHub Pages site. It opens in a new tab and only gains
link styling on hover.

Work entries and awards can include an optional `image` path relative to
`src/images/` and an `image_alt` description. For example,
`image: "knotml/knotml.png"` refers to `src/images/knotml/knotml.png`. The build
bundles images referenced by entries in `content/cv.yaml` and displays them on
their cards.

Blog posts are Markdown files in `content/posts/`; Work detail pages are
Markdown files in `content/work/`. Either may begin with YAML frontmatter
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
