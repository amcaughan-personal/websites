import { getCollection, type CollectionEntry } from 'astro:content';
import type { Section } from './sections';

export type Post = CollectionEntry<'posts'>;

/** Posts, newest first: all of them, or one section's. */
export async function getPosts(section?: Section): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !section || data.section === section);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The post's title, or how it starts if it has none. */
export function titleOf(post: Post): string {
  if (post.data.title) return post.data.title;
  const text = (post.body ?? '').replace(/[#*_>`[\]]/g, '').replace(/\s+/g, ' ').trim();
  return text.length > 70 ? `${text.slice(0, 70).replace(/\s+\S*$/, '')}…` : text;
}

export function urlOf(post: Post): string {
  return `/posts/${post.id}/`;
}

/** Dates are written without a time, so show them as the day they name wherever this is built. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
