import rss from '@astrojs/rss';
import { formatDate, getPosts, titleOf, urlOf } from './posts';
import { sections, type Section } from './sections';

/** The RSS feed of everything, or of one section. */
export async function feed(site: URL | undefined, section?: Section) {
  const posts = await getPosts(section);
  return rss({
    title: section ? `Data Doodles: ${sections[section].title}` : 'Data Doodles',
    description: section ? sections[section].description : 'Everything new, in order.',
    site: site!,
    items: posts.map((post) => ({
      title: titleOf(post),
      description: post.data.summary ?? `${sections[post.data.section].title}, ${formatDate(post.data.date)}`,
      pubDate: post.data.date,
      link: urlOf(post),
    })),
  });
}
