const { renderCv } = require("../../scripts/generate-cv");

test("separates CV headings and entries into distinct LaTeX paragraphs", () => {
  const cv = {
    profile: { name: "Example", emails: ["test@example.com"], linkedin: "example", github: "example", website: "https://example.com" },
    education: [{ institution: "School", location: "Town", degree: "Degree", dates: "2025", activities: ["Activity"],
      coursework: { graduate: [{ name: "Example Course", code: "MATH" }] } }],
    skills: {},
    awards: [],
    research: [{
      institution: "Institute", location: "Town", positions: [
        { title: "First role", dates: "2025", bullets: ["First bullet"] },
        { title: "Second role", dates: "2026", bullets: ["Second bullet"] },
      ],
    }],
    experience: [],
    projects: [{ name: "Project", language: "Language", tagline: "Description", date: "2025", bullets: ["Project bullet"] }],
  };

  const source = renderCv(cv);
  expect(source).toContain("\\href{https://example.com}{example.com}");
  expect(source).toContain("\\heading{School}{Town}\n\n\\begin{resumeentry}{Degree}");
  expect(source).toContain("\\textbf{Relevant Coursework:} (\\textit{Graduate}) Example Course");
  expect(source).toContain("\\heading{Institute}{Town}\n\n\\begin{resumeentry}{First role}");
  expect(source).toContain("\\end{resumeentry}\n\n\\begin{resumeentry}{Second role}");
  expect(source).toContain("\\heading{Project}{Language}\n\n\\begin{resumeentry}{Description}");
});

test("links external project URLs in the generated CV", () => {
  const cv = {
    profile: { name: "Example", emails: [], linkedin: "example", github: "example" },
    education: [], skills: {}, awards: [], research: [], experience: [],
    projects: [
      { name: "External", link: "https://example.com/project", language: "JS", tagline: "", date: "", bullets: [] },
      { name: "Internal", link: "/work/internal", language: "JS", tagline: "", date: "", bullets: [] },
    ],
  };
  const source = renderCv(cv);
  expect(source).not.toContain("Website:");
  expect(source).toContain("\\href{https://example.com/project}{External}");
  expect(source).toContain("\\heading{Internal}{JS}");
});
