---
tags: ["coding"]
date: "2026-12-15"
---

# How does this website work?

:: Some background and functionality.

I began writing this website in April of 2025, and after a *long* period of negligence, I finally had the time to get it into a finished state in December of 2026. I wanted to build this website as a nice way to display all of my work as a student, like a fancier alternative to a CV. However, unlike most personal websites, many features of this site were built from the ground up.

This website is ***100% static***; that is, there is **no** server updating its contents. In its essence, this site is mostly blank by default, and all of the content is filled in via a compiler prior to building. All CV-esque details are laid out in the `cv.yaml` file in the repository, which then compiles out and is displayed to the [HOME](/#/) page and the [WORK](/#/work) page. This includes the Education, Skills, and Awards sections in the HOME page as well as the entirety of the WORK page. Everything else in this site is compiled from a number of Markdown files via a custom-made compiler, which allows me to add some extra small features not available in Markdown by default like subheadings and YAML metadata. For example, each Markdown file begins with some YAML metadata in the following form:

```yaml
---
tags: ["tag1", "tag2", "tag3"]
date: "1970-01-01"
---
```

Furthermore, with my custom compiler, I am also able to write display equations:

$$
    i \hbar \frac{\partial}{\partial t}\Psi(\mathbf{r}, t) = \hat{H}\Psi(\mathbf{r}, t),
$$

as well as inline equations like $y = mx + b$. I can also include pictures:

![A knot neural network.](quantumposter.jpeg)

Add numeric citations with `[^1]`, then define them under `## References` with
entries like `[^1]: Author, Title.`. They render as `[1] Author, Title.`.
Enumerated lists use `1.`, while itemized lists use `-`.

I also implemented light and dark modes, which switch automatically based on the user's system.

Feel free to explore the rest of this site and see what I've added!
