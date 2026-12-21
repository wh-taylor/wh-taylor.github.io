import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { HomePage } from "./HomePage";

jest.mock("../compiler/compiler", () => ({ compileMarkdown: () => null }));
jest.mock("../generated/siteContent", () => ({
  cv: {
    profile: { name: "Example", emails: [] },
    education: [{
      institution: "Example University",
      degree: "Example Degree",
      location: "Example City",
      dates: "2025",
      coursework: { graduate: [
        { name: "Example Course", code: "MATH" },
        { name: "Course Two", code: "MATH" },
        { name: "Course Three", code: "MATH" },
        { name: "Course Four", code: "MATH" },
        { name: "Course Five", code: "CISC" },
      ] },
      research_interests: ["Example Interest"],
      activities: ["Example Activity"],
      directed_reading: [{ title: "Example Reading", author: "Example Author", term: "2025" }],
    }],
    research: [{ institution: "Research Institute", positions: [
      { title: "Featured Research", link: "/work/example", dates: "January - June 2025", bullets: ["Example research"], image: "research.png", image_alt: "Research photo" },
      { title: "Unlinked Research", bullets: ["Other research"] },
    ] }],
    projects: [
      { name: "Featured Project", link: "https://example.com/project", tagline: "Example tagline", date: "December 2026", bullets: ["Example project"], image: "project.png" },
      { name: "Imageless Project", link: "/work/imageless", date: "2024", bullets: ["Example project"] },
    ],
    skills: {},
    awards: [],
  },
  cvImages: { "research.png": "/research.png", "project.png": "/project.png" },
  homeMarkdown: "",
}));

test("shows a coursework preview and links to the full page", () => {
  const { container } = render(<MemoryRouter><HomePage /></MemoryRouter>);

  for (const heading of ["Coursework", "Research interests", "Activities"]) {
    expect(screen.getByRole("heading", { name: heading })).toBeVisible();
  }
  for (const item of ["Example Course", "Example Interest", "Example Activity"]) {
    expect(screen.getByText(item)).toBeVisible();
  }
  expect(screen.queryByText("Course Five")).not.toBeInTheDocument();
  expect(screen.queryByText("Example Reading")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "VIEW COURSEWORK" })).toHaveAttribute("href", "/coursework");
  expect(container.querySelector("details")).not.toBeInTheDocument();
  const educationHeading = screen.getByRole("heading", { name: "Example University", level: 3 }).parentElement!;
  expect(within(educationHeading).getByText("2025")).toBeVisible();
});

test("shows no images on featured cards", () => {
  render(<MemoryRouter><HomePage /></MemoryRouter>);

  expect(screen.queryByRole("img", { name: "Research photo" })).not.toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Featured Project image" })).not.toBeInTheDocument();
});

test("shows featured subtitles and dates for research and projects", () => {
  render(<MemoryRouter><HomePage /></MemoryRouter>);

  const project = screen.getByRole("heading", { name: "Featured Project" }).closest("article")!;
  expect(within(project).getByText("Example tagline")).toBeVisible();
  expect(within(project).getByText("December 2026")).toBeVisible();
  const research = screen.getByRole("heading", { name: "Featured Research" }).closest("article")!;
  expect(within(research).getByText("Research Institute")).toBeVisible();
  expect(within(research).getByText("January - June 2025")).toBeVisible();
  const imageless = screen.getByRole("heading", { name: "Imageless Project" }).closest("article")!;
  expect(imageless.querySelector(".cv-featured-subtitle")).not.toBeInTheDocument();
  expect(within(imageless).getByText("2024")).toBeVisible();
});

test("places linked work between interests and education", () => {
  const { container } = render(<MemoryRouter><HomePage /></MemoryRouter>);

  expect(Array.from(container.querySelectorAll(".cv-section > h2")).map((heading) => heading.textContent))
    .toEqual(["Research interests", "Work", "Education", "Skills", "Awards"]);
  expect(screen.getByRole("link", { name: "Featured Research" })).toHaveAttribute("href", "/work/example");
  expect(screen.getByRole("link", { name: "Featured Project" })).toHaveAttribute("href", "https://example.com/project");
  expect(screen.queryByText("Unlinked Research")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "VIEW ALL WORK" })).toHaveAttribute("href", "/work");
});
