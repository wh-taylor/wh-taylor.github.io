import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router";
import { CourseworkPage } from "./CourseworkPage";
import { HomePage } from "./HomePage";
import { CVPage } from "./CVPage";

jest.mock("../compiler/compiler", () => ({ compileMarkdown: () => null }));
jest.mock("../generated/siteContent", () => ({
  cv: {
    profile: { name: "Example", emails: [] },
    education: [{
      institution: "Example University", location: "Town", degree: "Degree", dates: "2025",
      coursework: {
        graduate: [{ name: "Analysis", code: "MATH 800" }],
        undergraduate: [{ name: "Algorithms", code: "CISC" }],
      },
      directed_reading: [{ title: "Example Reading", author: "Example Author", term: "2025" }],
    }],
    research: [], experience: [], projects: [], skills: {}, awards: [],
  },
  cvImages: {}, homeMarkdown: "",
}));

test("renders course names, codes and directed readings by institution", () => {
  const router = createMemoryRouter([{ path: "/coursework", element: <CourseworkPage /> }], {
    initialEntries: ["/coursework"],
  });
  render(<RouterProvider router={router} />);

  expect(screen.getByRole("heading", { name: "Example University" })).toBeVisible();
  expect(within(screen.getByText("Analysis").closest("li")!).getByText("MATH 800")).toBeVisible();
  expect(within(screen.getByText("Algorithms").closest("li")!).getByText("CISC")).toBeVisible();
  expect(screen.getByText("Example Reading")).toBeVisible();
  expect(screen.getByText("Example Author")).toBeVisible();
  expect(screen.getByRole("link", { name: "← HOME" })).toHaveAttribute("href", "/");
  router.dispose();
});

test.each([
  ["VIEW COURSEWORK", "Coursework"],
  ["VIEW CV", "Example"],
])("returns from %s to the Home scroll position", async (link, title) => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
  const setScrollY = (value: number) => Object.defineProperty(window, "scrollY", { configurable: true, value });
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation((x, y) => {
    if (typeof x === "number") setScrollY(y);
  });
  const router = createMemoryRouter([{
    path: "/", element: <><Outlet /><ScrollRestoration /></>,
    children: [
      { index: true, element: <HomePage /> },
      { path: "coursework", element: <CourseworkPage /> },
      { path: "cv", element: <CVPage /> },
    ],
  }]);
  try {
    render(<RouterProvider router={router} />);
    setScrollY(420);
    fireEvent.click(screen.getByRole("link", { name: link }));
    await screen.findByRole("heading", { name: title, level: 1 });
    fireEvent.click(screen.getByRole("link", { name: "← HOME" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 420);
  } finally {
    router.dispose();
    scrollTo.mockRestore();
    if (originalScrollY) Object.defineProperty(window, "scrollY", originalScrollY);
  }
});
