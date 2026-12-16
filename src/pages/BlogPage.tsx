import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { blogPosts } from "../generated/siteContent";
import { BlogEntry } from "./BlogEntry";
import "./BlogPage.css";

const savedFilters = new Map<string, { searchQuery: string; selectedTags: Set<string> }>();

export function BlogPage() {
  const { key } = useLocation();
  const [searchQuery, setSearchQuery] = useState(() => savedFilters.get(key)?.searchQuery ?? "");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => savedFilters.get(key)?.selectedTags ?? new Set());

  useEffect(() => {
    savedFilters.set(key, { searchQuery, selectedTags });
  }, [key, searchQuery, selectedTags]);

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
