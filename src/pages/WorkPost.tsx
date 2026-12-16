import { JSX } from "react";
import { Button } from "react-bootstrap";
import { useLocation, useParams } from "react-router";
import { compileMarkdown, getFrontmatter } from "../compiler/compiler";
import { ReturnToListLink } from "../components/ReturnToListLink";
import { workPosts } from "../generated/siteContent";

export function WorkPost(): JSX.Element {
  const { id } = useParams();
  const { state } = useLocation();
  const returnToHome = typeof state === "object" && state !== null &&
    "fromList" in state && state.fromList === "/";
  const returnPath = returnToHome ? "/" : "/work";
  const post = workPosts.find((entry) => entry.slug === id);

  if (!post) {
    return (
      <main className="work-post">
        <h1>Work entry not found</h1>
        <ReturnToListLink to={returnPath}>{returnToHome ? "← HOME" : "Back to Work"}</ReturnToListLink>
      </main>
    );
  }

  const frontmatter = getFrontmatter(post.markdown);

  return (
    <main className="work-post">
      <ReturnToListLink to={returnPath}>
        <Button className="back-button">{returnToHome ? "← HOME" : "← WORK"}</Button>
      </ReturnToListLink>
      {frontmatter.tags && (
        <div className="tags">
          {frontmatter.tags.map((tag) => (
            <span key={tag} className={`tag tag-${tag.toLowerCase()}`}>{tag.toUpperCase()}</span>
          ))}
        </div>
      )}
      <article className="article">{compileMarkdown(post.markdown)}</article>
    </main>
  );
}
