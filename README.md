# Hayden Taylor — Personal Website

**Live site: <https://wh-taylor.github.io>**

This is my personal website: a place to see my research, projects, coursework,
and writing in more depth than a one-page resume allows. It is meant to work as
an interactive CV.

## What you'll find

- **Home** — a short introduction, research interests, featured work, education,
  skills, and awards.
- **Work** — cards for my research, projects, and experience. Cards with more to
  say open a dedicated page, and project cards link to the project itself.
- **Coursework** — the courses I've taken and the directed readings I've done.
- **Blog** — occasional write-ups, searchable by tag. Posts support math
  equations, code samples, images, and citations.
- **CV** — an HTML version of my CV that matches the site, plus a downloadable
  PDF. Both are produced from the same data as the rest of the site, so they
  never fall out of sync.

The site also follows your system's light or dark mode and works on phones.

## How it's built

Everything on the site comes from a single data file, `content/cv.yaml`, plus a
handful of Markdown files. Updating a job, project, or award means editing that
file; the Home page, Work page, HTML CV, and PDF CV all update together.

The site is fully static (no server or database) and is deployed automatically
to GitHub Pages whenever changes are pushed to `main`.

## Technical details

- React 19 and TypeScript (Create React App), with hash-based routing.
- Build scripts in `scripts/` validate `content/cv.yaml` and turn it, along with
  the Markdown in `content/`, into a generated content module. The PDF CV is
  generated with LaTeX (`pdflatex`) from the same data.
- Markdown is rendered by a custom compiler (`src/compiler/`) that adds math
  (MathJax), syntax highlighting, citations, and YAML frontmatter.
- Tests use Jest and React Testing Library.

### Editing content

- `content/cv.yaml` — profile, education, coursework, research, projects,
  experience, skills, and awards. Optional `link` fields make a card clickable:
  a local path like `/work/gsp` opens `content/work/gsp.md`, and an `http(s)`
  URL opens in a new tab. Optional `image` (relative to `src/images/`) and
  `image_alt` add a picture to Work and award cards. `profile.website` appears
  in the CV headers.
- `content/main.md` — the Home page's About Me text.
- `content/posts/` and `content/work/` — blog posts and Work detail pages,
  optionally starting with YAML frontmatter:

  ```markdown
  ---
  date: "2026-12-14"
  tags: ["Research"]
  ---

  # Post title
  ```

### Commands

- `npm start` — local development server.
- `npm test -- --watchAll=false` — run the tests once.
- `npm run build` — production build in `build/`. Requires `pdflatex` with the
  `fullpage`, `titlesec`, `enumitem`, `hyperref`, `lastpage`, `fancyhdr`, and
  English `babel` packages for the PDF CV.
- `npm run generate:cv -- --sync-tex /absolute/path/to/cv.tex` — also overwrite
  a local LaTeX source file with the generated CV. Normal builds never modify
  files outside the repository.
