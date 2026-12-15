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
  expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Awards" })).toBeInTheDocument();
});
