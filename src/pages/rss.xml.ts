import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../lib/constants';
import { getVisiblePosts } from '../lib/content-filters';

export async function GET(context: APIContext) {
  const posts = await getVisiblePosts();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site?.href ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.excerpt,
      link: `/articles/${post.id}`,
    })),
  });
}
