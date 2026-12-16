import { ALL_BOOK_PAGES, getTrackById, type BookPage } from '@/data/book-structure';

export interface SearchItem {
  slug: string;
  number: string;
  title: string;
  originalTitle: string;
  summary: string;
  trackTitle: string;
  keywords: string[];
  isComplete: boolean;
}

export interface SearchResult {
  item: SearchItem;
  score: number;
  matchedIn: ('title' | 'originalTitle' | 'number' | 'keywords' | 'summary')[];
}

/**
 * Normalize Vietnamese text for accent-insensitive search:
 * - Lowercase
 * - Convert đ/Đ -> d
 * - Strip all Unicode combining diacritical marks (NFD)
 * - Collapse consecutive whitespace
 */
export function normalizeVietnamese(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSearchIndex(pages: BookPage[] = ALL_BOOK_PAGES): SearchItem[] {
  return pages.map((page) => {
    const track = getTrackById(page.track);
    return {
      slug: page.slug,
      number: page.number,
      title: page.title,
      originalTitle: page.originalTitle,
      summary: page.summary,
      trackTitle: track ? track.badge : '',
      keywords: page.keywords,
      isComplete: page.isComplete,
    };
  });
}

const DEFAULT_INDEX: SearchItem[] = buildSearchIndex(ALL_BOOK_PAGES);

export function searchBookItems(
  query: string,
  items: SearchItem[] = DEFAULT_INDEX,
  limit = 12
): SearchResult[] {
  const rawTrimmed = query.trim().toLowerCase();
  const normalizedQuery = normalizeVietnamese(query);

  if (!normalizedQuery) {
    return [];
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const results: SearchResult[] = [];

  for (const item of items) {
    const normTitle = normalizeVietnamese(item.title);
    const normOrig = normalizeVietnamese(item.originalTitle);
    const normNumber = normalizeVietnamese(item.number);
    const normSlug = normalizeVietnamese(item.slug.replace(/-/g, ' '));
    const normSummary = normalizeVietnamese(item.summary);
    const normKeywords = item.keywords.map(normalizeVietnamese).join(' ');

    const combined = `${normNumber} ${normTitle} ${normOrig} ${normKeywords} ${normSummary} ${normSlug}`;

    // Every token must exist in at least one searchable field
    const allMatch = tokens.every((token) => combined.includes(token));
    if (!allMatch) continue;

    let score = 0;
    const matchedIn = new Set<SearchResult['matchedIn'][number]>();

    // Exact or phrase match bonuses
    if (normTitle === normalizedQuery) {
      score += 120;
      matchedIn.add('title');
    } else if (normTitle.includes(normalizedQuery)) {
      score += 80;
      matchedIn.add('title');
    }

    if (item.title.toLowerCase().includes(rawTrimmed)) {
      score += 20; // Slight boost for exact diacritics match
    }

    if (normOrig.includes(normalizedQuery)) {
      score += 65;
      matchedIn.add('originalTitle');
    }

    if (normNumber && (normNumber === normalizedQuery || normNumber.startsWith(normalizedQuery))) {
      score += 90;
      matchedIn.add('number');
    }

    if (normKeywords.includes(normalizedQuery)) {
      score += 55;
      matchedIn.add('keywords');
    }

    if (normSummary.includes(normalizedQuery)) {
      score += 30;
      matchedIn.add('summary');
    }

    // Per-token scoring for multi-word queries
    for (const token of tokens) {
      if (normTitle.includes(token)) {
        score += 22;
        matchedIn.add('title');
      }
      if (normOrig.includes(token)) {
        score += 16;
        matchedIn.add('originalTitle');
      }
      if (normKeywords.includes(token)) {
        score += 14;
        matchedIn.add('keywords');
      }
      if (normSummary.includes(token)) {
        score += 7;
        matchedIn.add('summary');
      }
      if (normNumber.includes(token)) {
        score += 15;
        matchedIn.add('number');
      }
    }

    // Slight boost for completed Vietnamese lessons
    if (item.isComplete) {
      score += 6;
    }

    results.push({
      item,
      score,
      matchedIn: Array.from(matchedIn),
    });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}

/**
 * Helper for filtering reference tables (Keywords / Operators)
 * supporting Vietnamese with or without diacritics as well as raw Rust symbols.
 */
export function matchesVietnameseFilter(text: string, query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  if (text.toLowerCase().includes(trimmed.toLowerCase())) return true;
  const normQuery = normalizeVietnamese(trimmed);
  if (!normQuery) return false;
  const normText = normalizeVietnamese(text);
  return normQuery.split(' ').every((tok) => normText.includes(tok));
}
