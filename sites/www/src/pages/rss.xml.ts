import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { formatDate, getPosts, titleOf, urlOf } from '../posts';
import { sections } from '../sections';

// One feed of everything, for anyone who follows the site in a feed reader.
export async function GET({ site }: APIContext) {
  const posts = await getPosts();
  return rss({
    title: 'Everything',
    description: 'Reviews, small projects and passing thoughts.',
    site: site!,
    items: posts.map((post) => ({
      title: titleOf(post),
      description: post.data.summary ?? `${sections[post.data.section].title}, ${formatDate(post.data.date)}`,
      pubDate: post.data.date,
      link: urlOf(post),
    })),
  });
}
