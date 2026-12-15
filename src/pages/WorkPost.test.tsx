import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { WorkPost } from "./WorkPost";

jest.mock("../generated/siteContent", () => ({
  markdownImages: { "example.png": "/example.png" },
  workPosts: [{
    slug: "example-entry",
    title: "Example entry",
    date: "",
    tags: [],
    markdown: "---\ntags: [Research]\n---\n# Example entry\nFixture content.\n\n![Fixture image](example.png)",
  }],
}));

jest.mock("react-syntax-highlighter", () => () => null);
jest.mock("react-syntax-highlighter/dist/esm/styles/hljs", () => ({
  stackoverflowDark: {},
  stackoverflowLight: {},
}));

test("work detail pages return to Work rather than Blog", () => {
  render(
    <MemoryRouter initialEntries={["/work/example-entry"]}>
      <Routes>
        <Route path="/work/:id" element={<WorkPost />} />
      </Routes>
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "Example entry" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "← WORK" })).toHaveAttribute("href", "/work");
  expect(screen.getByRole("img", { name: "Fixture image" })).toHaveAttribute("src", "/example.png");
});
