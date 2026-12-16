import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ContentSizedImage } from "./ContentSizedImage";

test("keeps image proportions when the available width changes", () => {
  const contentRef = createRef<HTMLDivElement>();
  render(
    <>
      <div ref={contentRef}>Card content</div>
      <ContentSizedImage src="/image.png" alt="Example" className="image" contentRef={contentRef} maxWidth={160} />
    </>,
  );
  const image = screen.getByRole("img", { name: "Example" });
  Object.defineProperties(image, {
    naturalWidth: { value: 400 },
    naturalHeight: { value: 200 },
  });
  fireEvent.load(image);

  expect(image).toHaveStyle({ width: "160px", height: "auto" });
  expect(image.closest("a")).toHaveAttribute("href", "/image.png");
});
