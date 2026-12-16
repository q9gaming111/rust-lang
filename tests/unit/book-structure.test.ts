import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_BOOK_PAGES,
  LEARNING_TRACKS,
  getPrevNextPages,
} from '@/data/book-structure';
import glossaryData from '@/data/glossary.json';

const BOOK_CONTENT_DIR = path.resolve(process.cwd(), 'src/content/book');

describe('Book structure & MDX content 100% integrity', () => {
  it('has 5 main learning tracks and zero duplicate slugs', () => {
    expect(LEARNING_TRACKS).toHaveLength(5);

    const slugs = ALL_BOOK_PAGES.map((p) => p.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it('covers foreword, intro, all 21 chapters (ch01-ch21), and all 7 appendices (A-G)', () => {
    const slugSet = new Set(ALL_BOOK_PAGES.map((p) => p.slug));
    expect(slugSet.has('foreword')).toBe(true);
    expect(slugSet.has('ch00-00-introduction')).toBe(true);

    for (let ch = 1; ch <= 21; ch += 1) {
      const prefix = `ch${String(ch).padStart(2, '0')}-00-`;
      const found = ALL_BOOK_PAGES.some((p) => p.slug.startsWith(prefix));
      expect(found, `Missing chapter root starting with ${prefix}`).toBe(true);
    }

    expect(slugSet.has('appendix-00')).toBe(true);
    for (let app = 1; app <= 7; app += 1) {
      const prefix = `appendix-0${app}-`;
      const found = ALL_BOOK_PAGES.some((p) => p.slug.startsWith(prefix));
      expect(found, `Missing appendix starting with ${prefix}`).toBe(true);
    }
  });

  it('maintains an unbroken Prev/Next chain from foreword to appendix-07-nightly-rust', () => {
    expect(ALL_BOOK_PAGES[0].slug).toBe('foreword');
    expect(ALL_BOOK_PAGES[ALL_BOOK_PAGES.length - 1].slug).toBe('appendix-07-nightly-rust');

    for (let i = 0; i < ALL_BOOK_PAGES.length; i += 1) {
      const page = ALL_BOOK_PAGES[i];
      const { prev, next } = getPrevNextPages(page.slug);
      if (i === 0) {
        expect(prev).toBeNull();
      } else {
        expect(prev?.slug).toBe(ALL_BOOK_PAGES[i - 1].slug);
      }

      if (i === ALL_BOOK_PAGES.length - 1) {
        expect(next).toBeNull();
      } else {
        expect(next?.slug).toBe(ALL_BOOK_PAGES[i + 1].slug);
      }
    }
  });

  it('matches 1:1 between ALL_BOOK_PAGES and MDX files in src/content/book/', () => {
    const mdxFiles = fs
      .readdirSync(BOOK_CONTENT_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => f.replace(/\.mdx$/, ''))
      .sort();

    const structureSlugs = ALL_BOOK_PAGES.map((p) => p.slug).sort();

    expect(mdxFiles).toEqual(structureSlugs);
  });

  it('has zero broken internal /book/<slug> links inside any MDX file', () => {
    const validSlugs = new Set(ALL_BOOK_PAGES.map((p) => p.slug));
    const files = fs.readdirSync(BOOK_CONTENT_DIR).filter((f) => f.endsWith('.mdx'));
    const linkPattern = /\/book\/([a-z0-9-]+)/g;

    const brokenLinks: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(path.join(BOOK_CONTENT_DIR, file), 'utf8');
      for (const match of content.matchAll(linkPattern)) {
        const targetSlug = match[1];
        if (!validSlugs.has(targetSlug)) {
          brokenLinks.push(`${file} -> /book/${targetSlug}`);
        }
      }
    }

    expect(brokenLinks).toEqual([]);
  });

  it('has at least 25 unique glossary terms and valid term references across MDX files', () => {
    expect(glossaryData.length).toBeGreaterThanOrEqual(25);

    const glossaryIds = new Set(glossaryData.map((g) => g.id));
    expect(glossaryIds.size).toBe(glossaryData.length);

    const files = fs.readdirSync(BOOK_CONTENT_DIR).filter((f) => f.endsWith('.mdx'));
    const termTagPattern = /<Term[^>]*id="([^"]+)"/g;
    const unknownTerms: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(path.join(BOOK_CONTENT_DIR, file), 'utf8');
      for (const match of content.matchAll(termTagPattern)) {
        const id = match[1];
        if (!glossaryIds.has(id)) {
          unknownTerms.push(`${file}: <Term id="${id}">`);
        }
      }
    }

    expect(unknownTerms).toEqual([]);
  });
});
