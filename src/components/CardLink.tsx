import { JSX } from "react";
import { Link } from "react-router";

export function CardLink({ to, label, fromList }: { to: string; label: string; fromList: string }): JSX.Element {
  if (/^https?:\/\//i.test(to)) {
    return <a className="card-link" href={to} target="_blank" rel="noopener noreferrer" aria-label={label} />;
  }

  return <Link className="card-link" to={to} state={{ fromList }} aria-label={label} />;
}
