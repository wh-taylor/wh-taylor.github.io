import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { WorkPage } from "./WorkPage";

jest.mock("../generated/siteContent", () => ({
  cv: {
    research: [{
      institution: "Example Institute",
      location: "Example City",
      positions: [{
        title: "Example Research",
        context: "Example context",
        dates: "2025",
        link: "/work/example-research",
        title_link: "https://example.github.io/research",
        image: "example.png",
        image_alt: "Example research image",
        bullets: ["Example research description"],
      }],
    }],
    projects: [{
      name: "Example Project",
      slug: "example-project",
      language: "Example language",
      tagline: "Example tagline",
      date: "2025",
      title_link: "https://example.github.io/project",
      bullets: ["Example project description"],
    }],
    experience: [{
      institution: "Example Employer",
      location: "Example City",
      positions: [{
        title: "Example Role",
        dates: "2024",
        bullets: ["Example experience description"],
      }],
    }],
  },
  cvImages: { "example.png": "/example.png" },
}));

test("renders configured Work titles, images, and detail links", () => {
  render(
    <MemoryRouter>
      <WorkPage />
    </MemoryRouter>,
  );

  const tableOfContents = screen.getByRole("navigation", { name: "Work sections" });
  expect(within(tableOfContents).getAllByRole("link").map((link) => link.textContent))
    .toEqual(["Research", "Projects", "Experience"]);
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent))
    .toEqual(["Research", "Projects", "Experience"]);

  const researchCard = screen.getByRole("heading", { name: "Example Research" }).closest("article");
  expect(researchCard).not.toBeNull();
  if (researchCard) {
    const imageLink = within(researchCard).getByRole("link", { name: "Example research image" });
    expect(imageLink).toHaveAttribute("href", "/example.png");
    expect(imageLink).toHaveAttribute("target", "_blank");
    expect(within(researchCard).getByRole("link", {
      name: "Read more about Example Research",
    })).toHaveAttribute("href", "/work/example-research");
  }

  expect(screen.getByRole("heading", { name: "Example Project" }).querySelector("a"))
    .toHaveAttribute("href", "https://example.github.io/project");
  const experienceCard = screen.getByRole("heading", { name: "Example Role" }).closest("article");
  expect(experienceCard).not.toBeNull();
  if (experienceCard) {
    expect(within(experienceCard).queryByRole("link", { name: /Read more about/ }))
      .not.toBeInTheDocument();
  }
});

test("opens a section and scrolls it below the sticky header", () => {
  const header = document.createElement("header");
  header.className = "App-header";
  header.getBoundingClientRect = () => ({
    bottom: 270, top: 0, left: 0, right: 320, width: 320, height: 270,
    x: 0, y: 0, toJSON: () => ({}),
  });
  document.body.appendChild(header);
  try {
    render(<MemoryRouter><WorkPage /></MemoryRouter>);
    const section = document.getElementById("projects") as HTMLDetailsElement;
    section.open = false;
    section.scrollIntoView = jest.fn();

    fireEvent.click(within(screen.getByRole("navigation", { name: "Work sections" }))
      .getByRole("link", { name: "Projects" }));

    expect(section.open).toBe(true);
    expect(section.style.scrollMarginTop).toBe("286px");
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  } finally {
    header.remove();
  }
});
