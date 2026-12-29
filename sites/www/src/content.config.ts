import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sectionIds } from './sections';

// Every post, whatever its section, is a folder here with an index.md. The folder name is its address.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      section: z.enum(sectionIds),
      date: z.coerce.date(),
      title: z.string().optional(), // a quick thought can go without
      summary: z.string().optional(),

      // For reviews
      creator: z.string().optional(), // the artist, director or author
      year: z.number().int().optional(),
      rating: z.number().min(0).max(5).multipleOf(0.5).optional(),
      cover: image().optional(),
    }),
});

export const collections = { posts };
