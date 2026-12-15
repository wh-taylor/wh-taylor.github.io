import { JSX } from "react";
import { Button } from "react-bootstrap";
import { Link, useParams } from "react-router";
import { compileMarkdown, getFrontmatter } from "../compiler/compiler";
import { workPosts } from "../generated/siteContent";

export function WorkPost(): JSX.Element {
  const { id } = useParams();
  const post = workPosts.find((entry) => entry.slug === id);

  if (!post) {
    return (
      <main className="work-post">
        <h1>Work entry not found</h1>
        <Link to="/work">Back to Work</Link>
      </main>
    );
  }

  const frontmatter = getFrontmatter(post.markdown);

  return (
    <main className="work-post">
      <Link to="/work">
        <Button className="back-button">← WORK</Button>
      </Link>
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
