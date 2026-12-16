import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { BlogPage } from "./BlogPage";

jest.mock("react-syntax-highlighter", () => () => null);
jest.mock("react-syntax-highlighter/dist/esm/styles/hljs", () => ({
  stackoverflowDark: {},
  stackoverflowLight: {},
}));
jest.mock("../generated/siteContent", () => ({
  blogPosts: [
    {
      slug: "example-one",
      title: "Example One",
      date: "2025-01-01",
      tags: ["Research"],
      markdown: "---\ntags: [Research]\n---\n## Example One\nA searchable fixture phrase.",
    },
    {
      slug: "example-two",
      title: "Example Two",
      date: "2025-01-02",
      tags: ["Project"],
      markdown: "---\ntags: [Project]\n---\n## Example Two\nAn unrelated fixture phrase.",
    },
  ],
}));

test("search filters the configured blog entries", () => {
  render(
    <MemoryRouter>
      <BlogPage />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "Blog" })).toBeInTheDocument();
  expect(screen.getByText("Example One")).toBeInTheDocument();
  expect(screen.getByText("Example Two")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Example One" })).toHaveAttribute("href", "/blog/example-one");
  expect(screen.queryByText("READ MORE")).not.toBeInTheDocument();

  fireEvent.change(screen.getByRole("searchbox", { name: "Search posts" }), {
    target: { value: "searchable fixture phrase" },
  });

  expect(screen.getByText("Example One")).toBeInTheDocument();
  expect(screen.queryByText("Example Two")).not.toBeInTheDocument();
});
