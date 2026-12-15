import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { HomePage } from "./pages/HomePage";

jest.mock("react-syntax-highlighter", () => () => null);
jest.mock("react-syntax-highlighter/dist/esm/styles/hljs", () => ({
  stackoverflowDark: {},
  stackoverflowLight: {},
}));

test("renders the home page structure from the CV", () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

  expect(screen.getByRole("main")).toHaveClass("cv-page");
  const banner = screen.getByRole("region");
  expect(within(banner).getByRole("heading", { level: 1 })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
  const cvLink = screen.getByRole("link", { name: "VIEW CV" });
  expect(cvLink).toHaveAttribute("href", "/cv");
  expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Awards" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Awards" }).compareDocumentPosition(cvLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(cvLink.nextElementSibling?.tagName).toBe("FOOTER");
});
