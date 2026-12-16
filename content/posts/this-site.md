---
tags: ["reference"]
date: "2026-12-15"
---

# Site Technical Reference

:: Markdown features, file layout, and `cv.yaml` fields.

## File organization

| Path | Purpose |
| --- | --- |
| `content/cv.yaml` | Data for Home, Work, Coursework, and the HTML/PDF CV. |
| `content/main.md` | Home page About Me text. |
| `content/posts/<slug>.md` | Blog posts. The filename is the URL slug. |
| `content/work/<slug>.md` | Work detail pages, linked from `cv.yaml` as `/work/<slug>`. |
| `src/images/` | All images. Paths elsewhere are relative to this folder. |

`npm start`, `npm test`, and `npm run build` regenerate the content module from
these files first. Restart the dev server after editing `cv.yaml` to rebuild the PDF.

## Frontmatter

Posts and Work pages may begin with frontmatter. The title is the first `# ` heading.

```yaml
---
date: "2026-12-15"
tags: ["tag1", "tag2"]
---
```

Values are single-line `key: value` pairs; tag lists must be inline `[...]`.
Entries are sorted by `date`, newest first.

## Markdown features

| Feature | Syntax |
| --- | --- |
| Headings | `#` through `######` |
| Subtitle | `:: text` |
| Emphasis | `*italic*`, `**bold**`, `***both***` |
| Inline code | `` `code` `` |
| Inline code with backticks | ``` `` a`b `` ```; use a delimiter longer than any backtick run inside, and one padding space on each side is stripped |
| Code block | Triple backticks with a language name |
| Link | `[text](url)`; site pages look like `/#/work` |
| Image | `![alt](file.png)`, a path inside `src/images/` |
| Inline math | A formula wrapped in single dollar signs, e.g. $y = mx + b$ |
| Display math | A block between two lines of `$$` |
| Lists | `-` for bullets, `1.` for numbered |
| Table | Pipe table; `:---`, `:---:`, `---:` set alignment |
| Citation | `[^1]` in text |
| References | A `## References` (or `## Bibliography`) heading, then `[^1]: Entry.` lines |

A missing image path fails the build. Blog cards show a preview of the first
paragraph, truncated to 50 words.

## Specification of `cv.yaml`

Fields marked `?` are optional. Dates and similar fields are free-form strings.

| Section | Fields |
| --- | --- |
| `profile` | `name`, `emails` (list), `linkedin`, `github`, `website?` |
| `education[]` | `institution`, `location`, `degree`, `dates`, `gpa?`, `research_interests?` (list), `activities?` (list), `coursework?` (category to list of `{ name, code }`), `directed_reading?` (list of `{ title, author, term }`) |
| `research[]` | `institution`, `location`, `positions[]` |
| `research[].positions[]` | `title`, `dates`, `bullets` (list), `context?`, `related_project?`, `link?`, `image?`, `image_alt?` |
| `experience[]` | `institution`, `location`, `positions[]` |
| `experience[].positions[]` | `title`, `dates`, `bullets` (list), `link?`, `image?`, `image_alt?` |
| `projects[]` | `name`, `slug`, `language`, `tagline`, `date`, `bullets` (list), `link?`, `image?`, `image_alt?` |
| `awards[]` | `title`, `issuer`, `description`, `year`, `image?`, `image_alt?` |
| `skills` | Category name to a list of skills |

## Links, images, and featured work

- `link` makes the whole card clickable. `/work/<slug>` must match a file in
  `content/work/`; `http(s)://` URLs open in a new tab. Anything else fails the build.
  External project links also appear in the CV.
- `image` is relative to `src/images/`; `image_alt` is its description.
  Images appear on Work and award cards.
- Home's featured work is the first three entries with a `link`: research first,
  then projects, in file order.
- Bullets accept inline Markdown such as bold, code, and links.
