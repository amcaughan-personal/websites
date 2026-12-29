import type { APIContext } from 'astro';
import { feed } from '../feed';

export const GET = ({ site }: APIContext) => feed(site);
