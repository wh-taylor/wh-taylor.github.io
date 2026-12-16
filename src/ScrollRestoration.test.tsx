import { act, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import App from "./App";

jest.mock("./Header", () => ({
  Header: () => null,
}));
jest.mock("better-react-mathjax", () => ({
  MathJaxContext: ({ children }: { children: React.ReactNode }) => children,
}));

test("starts new pages at the top and restores history entry positions", async () => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
  const setScrollY = (value: number) => {
    Object.defineProperty(window, "scrollY", { configurable: true, value });
  };
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation((x, y) => {
    if (typeof x === "number") setScrollY(y);
  });
  const router = createMemoryRouter([{
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <div>Home fixture</div> },
      { path: "work", element: <div>Work fixture</div> },
      { path: "blog", element: <div>Blog fixture</div> },
    ],
  }]);

  try {
    render(<RouterProvider router={router} />);
    expect(screen.getByText("Home fixture")).toBeInTheDocument();

    setScrollY(240);
    scrollTo.mockClear();
    await act(async () => { await router.navigate("/work"); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

    setScrollY(510);
    scrollTo.mockClear();
    await act(async () => { await router.navigate("/blog"); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

    setScrollY(70);
    await act(async () => { await router.navigate(-1); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 510);
    await act(async () => { await router.navigate(-1); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 240);
    await act(async () => { await router.navigate(1); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 510);

    scrollTo.mockClear();
    await act(async () => { await router.navigate("/work"); });
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
  } finally {
    router.dispose();
    scrollTo.mockRestore();
    if (originalScrollY) Object.defineProperty(window, "scrollY", originalScrollY);
  }
});
