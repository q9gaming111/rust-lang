import { describe, expect, it } from 'vitest';
import {
  matchesVietnameseFilter,
  normalizeVietnamese,
  searchBookItems,
} from '@/utils/vn-search';

describe('Vietnamese accent-insensitive search utilities', () => {
  it('normalizes Vietnamese diacritics and đ/Đ accurately', () => {
    expect(normalizeVietnamese('Quyền sở hữu')).toBe('quyen so huu');
    expect(normalizeVietnamese('Đọc và Mượn biến')).toBe('doc va muon bien');
    expect(normalizeVietnamese('Vòng đời tham chiếu')).toBe('vong doi tham chieu');
    expect(normalizeVietnamese('Đa luồng & Bất đồng bộ')).toBe('da luong & bat dong bo');
    expect(normalizeVietnamese('  Hỏi  Ngã   Nặng  Sắc  Huyền  ')).toBe(
      'hoi nga nang sac huyen'
    );
  });

  it('finds Chapter 4 Ownership lessons when searching without diacritics ("quyen so huu")', () => {
    const results = searchBookItems('quyen so huu');
    expect(results.length).toBeGreaterThan(0);
    const slugs = results.map((r) => r.item.slug);
    expect(slugs).toContain('ch04-01-what-is-ownership');
  });

  it('finds Chapter 4 Ownership lessons when searching with diacritics or English', () => {
    const vnResults = searchBookItems('Quyền sở hữu');
    expect(vnResults.some((r) => r.item.slug === 'ch04-01-what-is-ownership')).toBe(true);

    const enResults = searchBookItems('ownership');
    expect(enResults.some((r) => r.item.slug === 'ch04-01-what-is-ownership')).toBe(true);
  });

  it('finds Borrowing lesson with "muon" and Lifetime lesson with "vong doi"', () => {
    const borrowResults = searchBookItems('muon');
    expect(borrowResults.some((r) => r.item.slug === 'ch04-02-references-and-borrowing')).toBe(
      true
    );

    const lifetimeResults = searchBookItems('vong doi');
    expect(lifetimeResults.some((r) => r.item.slug === 'ch10-03-lifetime-syntax')).toBe(true);
  });

  it('finds Appendix B Operators when searching "toan tu"', () => {
    const results = searchBookItems('toan tu');
    expect(results.some((r) => r.item.slug === 'appendix-02-operators')).toBe(true);
  });

  it('returns empty array for empty or whitespace queries', () => {
    expect(searchBookItems('')).toEqual([]);
    expect(searchBookItems('    ')).toEqual([]);
  });

  it('supports raw Rust symbols and Vietnamese accent-insensitive table filtering', () => {
    expect(matchesVietnameseFilter('..= Dải đóng inclusive range', '..=')).toBe(true);
    expect(matchesVietnameseFilter('? Toán tử lan truyền lỗi', '?')).toBe(true);
    expect(matchesVietnameseFilter('Toán tử lan truyền lỗi', 'lan truyen loi')).toBe(true);
    expect(matchesVietnameseFilter('Đánh dấu khả biến', 'danh dau kha bien')).toBe(true);
    expect(matchesVietnameseFilter('Từ khóa dự trữ', 'khong khop')).toBe(false);
  });
});
