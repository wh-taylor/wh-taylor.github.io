import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { CVPage } from "./CVPage";

jest.mock("../generated/siteContent", () => ({
  cv: {
    profile: { name: "Example Name", emails: ["example@example.com"], linkedin: "example", github: "example", website: "https://example.com" },
    education: [{ institution: "Example University", location: "Example City", degree: "Example Degree", dates: "2025", coursework: {
      graduate: [{ name: "Example Course", code: "MATH" }],
    } }],
    skills: { languages: ["Example Language"] },
    awards: [{ title: "Example Award", issuer: "Example University", description: "for *Example Work*", year: "2025" }],
    research: [{ institution: "Example Institute", location: "Example City", positions: [
      { title: "Example Research", context: "Example advisor", dates: "2025", bullets: ["**Notable** result"] },
    ] }],
    experience: [],
    projects: [{ name: "Example Project", language: "Example Language", tagline: "Example description", date: "2025", link: "https://example.com/project", bullets: ["Project work"] }],
  },
}));

test("renders CV data and links to the generated PDF", () => {
  render(<MemoryRouter><CVPage /></MemoryRouter>);
  expect(screen.getByRole("link", { name: "← HOME" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "DOWNLOAD PDF" })).toHaveAttribute("href", "/generated/cv.pdf");
  expect(screen.getByRole("heading", { name: "Example Name" })).toBeInTheDocument();
  const document = screen.getByRole("article", { name: "Curriculum vitae" });
  expect(within(document).getByRole("link", { name: "example.com" })).toHaveAttribute("href", "https://example.com");
  expect(within(document).getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent))
    .toEqual(["Education", "Skills", "Awards", "Research", "Experience", "Projects"]);
  expect(within(document).getByText("Notable").tagName).toBe("STRONG");
  expect(within(document).getByText("Example Work").tagName).toBe("EM");
  expect(within(document).getByText(/Example Research/)).toHaveTextContent("Example Research (Example advisor)");
  expect(within(document).getByText(/Relevant Coursework/).closest("li")).toHaveTextContent("Example Course");
  expect(within(document).getByRole("link", { name: "Example Project" })).toHaveAttribute("href", "https://example.com/project");
});
