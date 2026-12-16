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
    research: [{ positions: [
      { title: "Featured Research", link: "/work/example", bullets: ["Example research"], image: "research.png", image_alt: "Research photo" },
      { title: "Unlinked Research", bullets: ["Other research"] },
    ] }],
    projects: [
      { name: "Featured Project", title_link: "https://example.com/project", bullets: ["Example project"], image: "project.png" },
      { name: "Imageless Project", link: "/work/imageless", bullets: ["Example project"] },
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

test("shows linked images for featured research and projects when present", () => {
  render(<MemoryRouter><HomePage /></MemoryRouter>);

  const researchImage = screen.getByRole("img", { name: "Research photo" });
  expect(researchImage).toHaveAttribute("src", "/research.png");
  expect(researchImage.closest("a")).toHaveAttribute("href", "/research.png");
  expect(screen.getByRole("img", { name: "Featured Project image" })).toHaveAttribute("src", "/project.png");
  expect(screen.getByRole("heading", { name: "Imageless Project" }).closest("article")?.querySelector("img")).not.toBeInTheDocument();
});

test("places linked work between interests and education", () => {
  const { container } = render(<MemoryRouter><HomePage /></MemoryRouter>);

  expect(Array.from(container.querySelectorAll(".cv-section > h2")).map((heading) => heading.textContent))
    .toEqual(["Research interests", "Work", "Education", "Skills", "Awards"]);
  expect(screen.getByRole("link", { name: "Featured Research" })).toHaveAttribute("href", "/work/example");
  expect(screen.getByRole("link", { name: "Featured Project" })).toHaveAttribute("href", "https://example.com/project");
  expect(screen.queryByText("Unlinked Research")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "WORK" })).toHaveAttribute("href", "/work");
});
