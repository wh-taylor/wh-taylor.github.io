import { JSX, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";

export function ReturnToListLink({ to, children }: { to: "/work" | "/blog"; children: ReactNode }): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const state: unknown = location.state;
  const fromList = typeof state === "object" && state !== null &&
    "fromList" in state && state.fromList === to;

  return (
    <Link
      to={to}
      onClick={(event) => {
        if (fromList && event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey) {
          event.preventDefault();
          navigate(-1);
        }
      }}
    >
      {children}
    </Link>
  );
}
