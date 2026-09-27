import type { CollectionEntry } from 'astro:content';
import { getCollection } from 'astro:content';

/**
 * Determines if a blog post should be visible in listings.
 *
 * Rules:
 * - In DEV mode, all posts are visible (matches existing draft preview behavior).
 * - In production: `draft` must be false AND `published` must be true AND
 *   (`publishDate` must be absent or <= now).
 *
 * @param post - A blog collection entry
 * @returns true if the post should appear in listings
 */
export function isPostVisible(post: CollectionEntry<'blog'>): boolean {
  if (import.meta.env.DEV) return true;

  if (post.data.draft) return false;
  if (!post.data.published) return false;
  if (!post.data.publishDate) return true;

  return post.data.publishDate <= new Date();
}

/**
 * Returns all visible blog posts, sorted by date (newest first).
 * Uses isPostVisible() for consistent filtering across all listing pages.
 */
export async function getVisiblePosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', (post) => isPostVisible(post));
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
