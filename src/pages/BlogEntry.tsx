import { JSX } from "react";
import { Button } from "react-bootstrap";
import { Link } from "react-router";
import { getFrontmatter, compileMarkdownPreview } from "../compiler/compiler";
import { blogPosts } from "../generated/siteContent";

type BlogPostData = (typeof blogPosts)[number];

interface BlogEntryProps {
  post: BlogPostData;
  index: number;
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

export function BlogEntry({ post, index }: BlogEntryProps): JSX.Element {
  const frontmatter = getFrontmatter(post.markdown);
  const tags = frontmatter.tags ?? [];

  return (
    <article className="blog-entry" style={{ animationDelay: `${0.1 * index}s` }}>
      {compileMarkdownPreview(post.markdown)}
      {post.date && <div className="date">{formatDate(post.date)}</div>}
      {tags.length > 0 && (
        <div className="tags">
          {tags.map((tag) => (
            <span key={tag} className={`tag tag-${tag.toLowerCase()}`}>{tag.toUpperCase()}</span>
          ))}
        </div>
      )}
      <Link to={`/blog/${post.slug}`} state={{ fromList: "/blog" }}>
        <Button>READ MORE</Button>
      </Link>
    </article>
  );
}
