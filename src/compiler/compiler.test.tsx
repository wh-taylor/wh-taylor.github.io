import { render, screen } from "@testing-library/react";
import { compileMarkdown } from "./compiler";
import { parseMarkdown } from "./parser";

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
  expect(screen.getByRole("link", { name: "[1]" })).toHaveClass("markdown-link");
  expect(screen.getByRole("listitem")).toHaveAttribute("id", "reference-1");
  expect(screen.getByRole("listitem")).toHaveTextContent("[1] Example source.");
});

test("marks Markdown links for hover styling", () => {
  render(<>{compileMarkdown("Visit [the site](https://example.com).")}</>);

  expect(screen.getByRole("link", { name: "the site" })).toHaveClass("markdown-link");
});

test("joins wrapped paragraph lines without losing characters or inline formatting", () => {
  const markdown = [
    "Add numeric citations with `[^1]`, then define them under `## References` with",
    "entries like `[^1]: Author, Title.`. They render as `[1] Author, Title.`.",
    "Enumerated lists use `1.`, while itemized lists use `-`.",
    "",
    "A separate paragraph.",
  ].join("\n");

  const { container } = render(<>{compileMarkdown(markdown)}</>);

  const paragraphs = container.querySelectorAll("p");
  expect(paragraphs).toHaveLength(2);
  expect(paragraphs[0]).toHaveTextContent(
    "Add numeric citations with [^1], then define them under ## References with entries like [^1]: Author, Title.. They render as [1] Author, Title.. Enumerated lists use 1., while itemized lists use -.",
  );
  expect(paragraphs[0].querySelectorAll("code")).toHaveLength(6);
  expect(paragraphs[1]).toHaveTextContent("A separate paragraph.");
});

test("ends wrapped paragraphs at subsequent Markdown blocks", () => {
  const markdown = [
    "# Heading",
    "First line",
    "second line",
    "## Next heading",
    "- First item",
    "- Second item",
    "A table follows",
    "| Name | Value |",
    "| --- | --- |",
    "| One | Two |",
  ].join("\n");

  render(<>{compileMarkdown(markdown)}</>);

  expect(screen.getByRole("heading", { name: "Heading" })).toBeInTheDocument();
  expect(screen.getByText("First line second line").closest("p")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Next heading" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("A table follows").closest("p")).toBeInTheDocument();
  expect(screen.getByRole("table")).toBeInTheDocument();
});

test("keeps characters after adjacent image, math, and code blocks", () => {
  const markdown = [
    "![Diagram](diagram.png)",
    "After image.",
    "$$",
    "x + y",
    "$$",
    "After math.",
    "```yaml",
    "name: example",
    "```",
    "After code.",
  ].join("\n");

  const nodes = parseMarkdown(markdown);

  expect(nodes?.map((node) => node.type)).toEqual([
    "img", "p", "mathblock", "p", "codeblock", "p",
  ]);
  expect(nodes?.[0]).toMatchObject({ src: "diagram.png", text: "Diagram" });
  expect(nodes?.[1]).toMatchObject({ text: [{ type: "text", text: "After image." }] });
  expect(nodes?.[2]).toMatchObject({ text: "\nx + y\n" });
  expect(nodes?.[3]).toMatchObject({ text: [{ type: "text", text: "After math." }] });
  expect(nodes?.[4]).toMatchObject({ lang: "yaml", text: "name: example" });
  expect(nodes?.[5]).toMatchObject({ text: [{ type: "text", text: "After code." }] });
});

test("supports multi-backtick inline code delimiters", () => {
  const { container } = render(<>{compileMarkdown("A `` a`b `` and ``` x``y ``` and `plain` and stray ``` end")}</>);

  expect(Array.from(container.querySelectorAll("code")).map((code) => code.textContent))
    .toEqual(["a`b", "x``y", "plain"]);
  expect(container).toHaveTextContent("stray ``` end");
});
