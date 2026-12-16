const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const yaml = require("js-yaml");

const root = path.resolve(__dirname, "..");

function tex(value) {
  return String(value).replace(/[\\{}$&#_%~^]/g, (character) => ({
    "\\": "\\textbackslash{}", "{": "\\{", "}": "\\}", "$": "\\$",
    "&": "\\&", "#": "\\#", "_": "\\_", "%": "\\%",
    "~": "\\textasciitilde{}", "^": "\\textasciicircum{}",
  })[character]);
}

function rich(value) {
  return String(value).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part) => {
    if (part.startsWith("**") && part.endsWith("**")) return `\\textbf{${tex(part.slice(2, -2))}}`;
    if (part.startsWith("*") && part.endsWith("*")) return `\\textit{${tex(part.slice(1, -1))}}`;
    return tex(part);
  }).join("");
}

function label(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function bullets(items) {
  return items.map((item) => `\\item ${rich(item)}`).join("\n");
}

function groupSections(groups) {
  return groups.map((group) => [
    `\\heading{${tex(group.institution)}}{${tex(group.location)}}`,
    ...group.positions.map((position) => [
      `\\begin{resumeentry}{${tex(position.title)}${position.context ? ` (${tex(position.context)})` : ""}}{${tex(position.dates)}}`,
      bullets(position.bullets),
      "\\end{resumeentry}",
    ].join("\n")),
  ].join("\n\n")).join("\n\n");
}

const preamble = String.raw`\documentclass[letterpaper,11pt]{article}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{lastpage}
\usepackage{fancyhdr}
\usepackage[english]{babel}
\setlist[itemize,description]{itemsep=0pt}
\addtolength{\oddsidemargin}{-0.5in}
\addtolength{\evensidemargin}{-0.5in}
\addtolength{\textwidth}{1in}
\addtolength{\topmargin}{-.5in}
\addtolength{\textheight}{1.0in}
\pagestyle{fancy}
\fancyhf{}
\fancyfoot[R]{\ \thepage{} of \pageref{LastPage}}
\renewcommand{\headrulewidth}{0pt}
\renewcommand{\footrulewidth}{0pt}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}
\setlength{\footskip}{14pt}
\titleformat{\section}{
  \vspace{-4pt}\bfseries\raggedright\large
}{}{0em}{}[\titlerule\vspace{-5pt}]
\newcommand{\block}[1]{
    \begin{tabular*}{0.99\textwidth}[t]{l@{\extracolsep{\fill}}r}
        #1
    \end{tabular*}
}
\newcommand{\heading}[2]{\block{\textbf{#1} & #2}}
\newcommand{\subheading}[2]{\block{\textit{#1} & \textit{#2}}}
\newenvironment{resumeentry}[2]{
    \subheading{#1}{#2}
    \vspace{-15pt}\begin{itemize}
}{
    \end{itemize}\vspace{-5pt}
}
\newcommand{\linkmail}[1]{\href{mailto:#1}{#1}}
\begin{document}
\small
`;

function renderCv(cv) {
  const education = cv.education.map((entry) => {
    const details = [];
    if (entry.coursework && Object.keys(entry.coursework).length) {
      details.push(`\\item \\textbf{Relevant Coursework:} ${Object.entries(entry.coursework)
        .map(([category, courses]) => `(\\textit{${tex(label(category))}}) ${courses.map((course) => tex(course.name)).join(", ")}`).join(", ")}`);
    }
    if (entry.research_interests?.length) details.push(`\\item \\textbf{Research Interests:} ${entry.research_interests.map(tex).join(", ")}`);
    if (entry.activities?.length) details.push(`\\item \\textbf{Activities:} ${entry.activities.map(tex).join(", ")}`);
    if (entry.directed_reading?.length) {
      details.push(`\\item \\textbf{Directed Reading Program:} ${entry.directed_reading.map((reading) =>
        `\\textit{${tex(reading.title)}} by ${tex(reading.author)} (${tex(reading.term)})`).join(", ")}`);
    }
    return [
      `\\heading{${tex(entry.institution)}}{${tex(entry.location)}}`,
      [
        `\\begin{resumeentry}{${tex(entry.degree)}${entry.gpa ? ` (GPA: ${tex(entry.gpa)})` : ""}}{${tex(entry.dates)}}`,
        ...details,
        "\\end{resumeentry}",
      ].join("\n"),
    ].join("\n\n");
  }).join("\n\n");

  const profile = cv.profile;
  const body = [
    `\\block{\\textbf{\\Large ${tex(profile.name)}} & Email: ${profile.emails.map((email) => `\\linkmail{${tex(email)}}`).join(" $\\|$ ")} \\\\}`,
    `\\block{\\href{https://linkedin.com/in/${tex(profile.linkedin)}}{LinkedIn: /in/${tex(profile.linkedin)}} & GitHub: \\href{https://github.com/${tex(profile.github)}}{@${tex(profile.github)}} \\\\}`,
    ...(profile.website ? [`\\block{Website: \\href{${tex(profile.website)}}{${tex(profile.website.replace(/^https?:\/\//i, ""))}} & \\\\}`] : []),
    "\\section{Education}", education,
    "\\section{Skills}", "\\vspace{5pt}", [
      "\\begin{description}",
      ...Object.entries(cv.skills).map(([category, skills]) => `\\item \\textbf{${tex(label(category))}:} ${skills.map(tex).join(", ")}`),
      "\\end{description}",
    ].join("\n"),
    "\\section{Awards}", "\\vspace{5pt}", [
      "\\begin{itemize}",
      ...cv.awards.map((award) => `\\item \\textbf{${rich(award.title)}}, ${tex(award.issuer)}${award.description ? `, ${rich(award.description)}` : ""} (${tex(award.year)})`),
      "\\end{itemize}",
    ].join("\n"),
    "\\section{Research}", groupSections(cv.research),
    "\\section{Experience}", groupSections(cv.experience),
    "\\section{Projects}",
    ...cv.projects.map((project) => [
      `\\heading{${project.link && /^https?:\/\//i.test(project.link) ? `\\href{${tex(project.link)}}{${tex(project.name)}}` : tex(project.name)}}{${tex(project.language)}}`,
      [
        `\\begin{resumeentry}{${tex(project.tagline)}}{${tex(project.date)}}`,
        bullets(project.bullets),
        "\\end{resumeentry}",
      ].join("\n"),
    ].join("\n\n")),
    "\\end{document}",
  ].join("\n\n");

  return `${preamble}\n${body}\n`;
}

if (require.main === module) {
  const cv = yaml.load(fs.readFileSync(path.join(root, "content/cv.yaml"), "utf8"));
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== "--sync-tex" || !path.isAbsolute(args[1]))) {
    throw new Error("Usage: node scripts/generate-cv.js [--sync-tex /absolute/path/to/cv.tex]");
  }

  const source = renderCv(cv);
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "website-cv-"));
  try {
    const sourcePath = path.join(temporaryDirectory, "cv.tex");
    fs.writeFileSync(sourcePath, source);
    for (let pass = 0; pass < 2; pass += 1) {
      const result = spawnSync("pdflatex", ["-interaction=nonstopmode", "-halt-on-error", "-output-directory", temporaryDirectory, sourcePath], { encoding: "utf8" });
      if (result.error) throw new Error(`Could not run pdflatex: ${result.error.message}`);
      if (result.status !== 0) throw new Error(`pdflatex failed:\n${result.stdout}\n${result.stderr}`);
    }
    const output = path.join(root, "public/generated");
    fs.mkdirSync(output, { recursive: true });
    fs.copyFileSync(path.join(temporaryDirectory, "cv.pdf"), path.join(output, "cv.pdf"));
    if (args.length) fs.writeFileSync(args[1], source);
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

module.exports = { renderCv };
