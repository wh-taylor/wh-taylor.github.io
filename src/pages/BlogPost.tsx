import { JSX } from "react";
import { Button } from "react-bootstrap";
import { useParams } from "react-router";
import { compileMarkdown, getFrontmatter } from "../compiler/compiler";
import { ReturnToListLink } from "../components/ReturnToListLink";
import { blogPosts } from "../generated/siteContent";

export function BlogPost(): JSX.Element {
  const { id } = useParams();
  const post = blogPosts.find((entry) => entry.slug === id);

  if (!post) {
    return (
      <main className="blog-post">
        <h1>Post not found</h1>
        <ReturnToListLink to="/blog">Back to Blog</ReturnToListLink>
      </main>
    );
  }

  const frontmatter = getFrontmatter(post.markdown);

  return (
    <main className="blog-post">
      <ReturnToListLink to="/blog">
        <Button className="back-button">← BLOG</Button>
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
