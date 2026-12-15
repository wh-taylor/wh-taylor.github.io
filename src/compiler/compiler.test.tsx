import { render, screen } from "@testing-library/react";
import { compileMarkdown } from "./compiler";

jest.mock("react-syntax-highlighter", () => () => null);
jest.mock("react-syntax-highlighter/dist/esm/styles/hljs", () => ({
  stackoverflowDark: {},
  stackoverflowLight: {},
}));
jest.mock("../generated/siteContent", () => ({
  markdownImages: {},
}));

test("compiles Markdown tables with cell content and alignment", () => {
  const markdown = [
    "| Model | Accuracy |",
    "| :--- | ---: |",
    "| **FNN** | 96% |",
  ].join("\n");

  render(<>{compileMarkdown(markdown)}</>);

  expect(screen.getByRole("table")).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Model" })).toHaveStyle({ textAlign: "left" });
  expect(screen.getByRole("columnheader", { name: "Accuracy" })).toHaveStyle({ textAlign: "right" });
  expect(screen.getByText("FNN").tagName).toBe("STRONG");
  expect(screen.getByRole("cell", { name: "96%" })).toHaveStyle({ textAlign: "right" });
});

test("compiles enumerated and itemized lists as semantic lists", () => {
  const markdown = [
    "3. First item",
    "4. **Second item**",
    "",
    "- Red",
    "- Blue",
  ].join("\n");

  render(<>{compileMarkdown(markdown)}</>);

  const lists = screen.getAllByRole("list");
  expect(lists[0].tagName).toBe("OL");
  expect(lists[0]).toHaveAttribute("start", "3");
  expect(lists[1].tagName).toBe("UL");
  expect(screen.getByText("Second item").tagName).toBe("STRONG");
  expect(screen.getByText("Red").closest("li")).toBeInTheDocument();
});

test("links numeric citations to numbered bibliography entries", () => {
  const markdown = "A source is cited here[^1].\n\n## References\n\n[^1]: Example source.";

  render(<>{compileMarkdown(markdown)}</>);

  expect(screen.getByRole("link", { name: "[1]" })).toHaveAttribute("href", "#reference-1");
  expect(screen.getByRole("listitem")).toHaveAttribute("id", "reference-1");
  expect(screen.getByRole("listitem")).toHaveTextContent("[1] Example source.");
});
