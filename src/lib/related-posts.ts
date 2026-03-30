import type { CollectionEntry } from 'astro:content';

interface ScoredPost {
  post: CollectionEntry<'blog'>;
  score: number;
}

/**
 * Returns up to `limit` related posts based on tag intersection scoring.
 * Posts are ranked by shared tag count (descending), then by date (newest first).
 * The current post is always excluded.
 * Only posts passing the visibility filter should be provided as candidates.
 *
 * @param currentPost - The post to find related posts for
 * @param allPosts - All visible posts (pre-filtered by isPostVisible)
 * @param limit - Maximum number of related posts to return (default 3)
 * @returns Array of related posts, empty if fewer than 2 candidates with shared tags
 */
export function getRelatedPosts(
  currentPost: CollectionEntry<'blog'>,
  allPosts: CollectionEntry<'blog'>[],
  limit = 3
): CollectionEntry<'blog'>[] {
  const currentTags = new Set(currentPost.data.tags);

  const scored: ScoredPost[] = allPosts
    .filter((post) => post.id !== currentPost.id)
    .map((post) => {
      const sharedTags = post.data.tags.filter((tag) =>
        currentTags.has(tag)
      ).length;
      return { post, score: sharedTags };
    })
    .filter((entry) => entry.score >= 1);

  // Sort by score descending, then by date descending (newest first)
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.post.data.date.getTime() - a.post.data.date.getTime();
  });

  // AC-9: Hide section when fewer than 2 candidates
  if (scored.length < 2) return [];

  return scored.slice(0, limit).map((entry) => entry.post);
}
