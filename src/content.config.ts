import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const book = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/book' }),
  schema: z.object({
    title: z.string(),
    originalTitle: z.string().optional(),
    chapterNumber: z.string().default(''),
    track: z.enum([
      'intro',
      'getting-started',
      'core',
      'practical',
      'performance',
      'advanced',
      'appendix',
    ]),
    estimatedMinutes: z.number().int().positive().default(5),
    summary: z.string(),
    status: z.enum(['complete', 'draft']).default('complete'),
    terms: z.array(z.string()).default([]),
    officialSlug: z.string().optional(),
  }),
});

export const collections = { book };
