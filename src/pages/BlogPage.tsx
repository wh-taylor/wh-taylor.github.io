import { useMemo, useState } from "react";
import { blogPosts } from "../generated/siteContent";
import { BlogEntry } from "./BlogEntry";
import "./BlogPage.css";

export function BlogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());

  const allTags = useMemo(
    () => Array.from(new Set(blogPosts.flatMap((post) => post.tags))).sort(),
    [],
  );

  const filteredPosts = blogPosts.filter((post) => {
    const matchesSearch = `${post.title}\n${post.markdown}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesTags = selectedTags.size === 0 || post.tags.some((tag) => selectedTags.has(tag));
    return matchesSearch && matchesTags;
  });

  const toggleTag = (tag: string) => {
    setSelectedTags((current) => {
      const next = new Set(current);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  return (
    <main className="blog-page">
      <h1>Blog</h1>
      <p className="subtitle">Notes, essays, and whatever else I want to write about.</p>

      <div className="search-bar">
        <input
          type="search"
          placeholder="Search posts..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="search-input"
          aria-label="Search posts"
        />
      </div>

      {allTags.length > 0 && (
        <div className="filter-buttons" aria-label="Filter by tag">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`filter-btn ${selectedTags.has(tag) ? "active" : ""}`}
              aria-pressed={selectedTags.has(tag)}
              onClick={() => toggleTag(tag)}
            >
              {tag.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <div className="no-results">No posts matched.</div>
      ) : (
        <div className="entry-list">
          {filteredPosts.map((post, index) => (
            <BlogEntry key={post.slug} post={post} index={index} />
          ))}
        </div>
      )}
    </main>
  );
}
