import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router";
import { BlogPage } from "./BlogPage";
import { BlogPost } from "./BlogPost";
import { WorkPage } from "./WorkPage";
import { WorkPost } from "./WorkPost";
import { HomePage } from "./HomePage";
import { PageContainer } from "./PageContainer";

jest.mock("react-syntax-highlighter", () => () => null);
jest.mock("react-syntax-highlighter/dist/esm/styles/hljs", () => ({
  stackoverflowDark: {},
  stackoverflowLight: {},
}));
jest.mock("../generated/siteContent", () => ({
  markdownImages: {},
  cvImages: {},
  homeMarkdown: "",
  cv: {
    profile: { name: "Example", emails: [] },
    education: [{ institution: "Institute", location: "Town", degree: "Degree", dates: "2025" }],
    skills: {},
    awards: [],
    research: [{ institution: "Institute", location: "Town", positions: [{
      title: "Work fixture", dates: "2025", bullets: [], link: "/work/example",
    }] }],
    projects: [],
    experience: [],
  },
  workPosts: [{ slug: "example", markdown: "# Work detail\nContent." }],
  blogPosts: [{ slug: "example", title: "Blog fixture", date: "", tags: [], markdown: "# Blog detail\nContent." }],
}));

function createRouter(initialEntry: string) {
  return createMemoryRouter([{
    path: "/",
    element: <><Outlet /><ScrollRestoration /></>,
    children: [
      { index: true, element: <HomePage /> },
      { path: "work", element: <PageContainer />, children: [
        { index: true, element: <WorkPage /> },
        { path: ":id", element: <WorkPost /> },
      ] },
      { path: "blog", element: <PageContainer />, children: [
        { index: true, element: <BlogPage /> },
        { path: ":id", element: <BlogPost /> },
      ] },
    ],
  }], { initialEntries: [initialEntry] });
}

test.each([
  ["/work", "Work fixture", "Work detail", "← WORK"],
  ["/blog", "Blog fixture", "Blog detail", "← BLOG"],
])("returning from a %s card restores the list position", async (path, cardLink, detail, back) => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
  const setScrollY = (value: number) => Object.defineProperty(window, "scrollY", { configurable: true, value });
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation((x, y) => {
    if (typeof x === "number") setScrollY(y);
  });
  const router = createRouter(path);
  try {
    render(<RouterProvider router={router} />);
    const listContainer = screen.getByRole("link", { name: cardLink }).closest(".App-body");
    expect(listContainer).not.toHaveClass("page-container--static");
    if (path === "/blog") {
      fireEvent.change(screen.getByRole("searchbox", { name: "Search posts" }), { target: { value: "Content" } });
    } else {
      const projects = screen.getByRole("heading", { name: "Projects" }).closest("details");
      expect(projects).not.toBeNull();
      if (projects) {
        projects.open = false;
        fireEvent(projects, new Event("toggle"));
      }
    }
    setScrollY(420);
    fireEvent.click(screen.getByRole("link", { name: cardLink }));
    await screen.findByRole("heading", { name: detail });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    expect(screen.getByRole("heading", { name: detail }).closest(".App-body")).toBe(listContainer);
    expect(listContainer).toHaveClass("page-container--static");

    fireEvent.click(screen.getByRole("link", { name: back }));
    await waitFor(() => expect(router.state.location.pathname).toBe(path));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 420);
    expect(listContainer).toHaveClass("page-container--static");
    if (path === "/blog") {
      expect(screen.getByRole("searchbox", { name: "Search posts" })).toHaveValue("Content");
    } else {
      expect(screen.getByRole("heading", { name: "Projects" }).closest("details")).not.toHaveAttribute("open");
    }
  } finally {
    router.dispose();
    scrollTo.mockRestore();
    if (originalScrollY) Object.defineProperty(window, "scrollY", originalScrollY);
  }
});

test("returning from featured work restores the Home position", async () => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
  const setScrollY = (value: number) => Object.defineProperty(window, "scrollY", { configurable: true, value });
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation((x, y) => {
    if (typeof x === "number") setScrollY(y);
  });
  const router = createRouter("/");
  try {
    render(<RouterProvider router={router} />);
    setScrollY(420);
    fireEvent.click(screen.getByRole("link", { name: "Work fixture" }));
    await screen.findByRole("heading", { name: "Work detail" });
    expect(screen.getByRole("heading", { name: "Work detail" }).closest(".App-body"))
      .toHaveClass("page-container--static");
    fireEvent.click(screen.getByRole("link", { name: "← HOME" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 420);
  } finally {
    router.dispose();
    scrollTo.mockRestore();
    if (originalScrollY) Object.defineProperty(window, "scrollY", originalScrollY);
  }
});

test.each([
  ["/work/example", "← WORK", "/work"],
  ["/blog/example", "← BLOG", "/blog"],
])("a directly opened %s returns to its list", async (path, back, expected) => {
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  const router = createRouter(path);
  try {
    render(<RouterProvider router={router} />);
    fireEvent.click(screen.getByRole("link", { name: back }));
    await waitFor(() => expect(router.state.location.pathname).toBe(expected));
  } finally {
    router.dispose();
    scrollTo.mockRestore();
  }
});
