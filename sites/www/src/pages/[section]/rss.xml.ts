import type { APIContext } from 'astro';
import { feed } from '../../feed';
import { sectionIds, type Section } from '../../sections';

export function getStaticPaths() {
  return sectionIds.map((section) => ({ params: { section } }));
}

export const GET = ({ site, params }: APIContext) => feed(site, params.section as Section);
