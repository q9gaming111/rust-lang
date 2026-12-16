import { describe, expect, it } from 'vitest';
import { computePopoverHorizontalOffset } from '@/components/learning/Term';
import { parseInlineCodeSegments } from '@/components/learning/LessonQuiz';

describe('Term popover viewport clamping', () => {
  it('keeps centered popover unshifted when it fits comfortably inside desktop viewport', () => {
    // 1280px desktop, trigger centered at x=600, popover width 288px
    const offset = computePopoverHorizontalOffset(560, 80, 288, 1280);
    expect(offset).toBe(0);
  });

  it('clamps popover away from left edge on 390px mobile viewport', () => {
    // Trigger near left edge: left=16, width=80 -> center=56, centeredLeft=-88
    // Clamped left should be padding=12 -> offset=+100
    const offset = computePopoverHorizontalOffset(16, 80, 288, 390, 12);
    const renderedLeft = 16 + 80 / 2 - 288 / 2 + offset;
    const renderedRight = renderedLeft + 288;
    expect(renderedLeft).toBeGreaterThanOrEqual(12);
    expect(renderedRight).toBeLessThanOrEqual(390 - 12);
  });

  it('clamps popover away from right edge on 390px mobile viewport', () => {
    // Trigger near right edge: left=300, width=74 -> center=337, centeredLeft=193, right=481
    const offset = computePopoverHorizontalOffset(300, 74, 288, 390, 12);
    const renderedLeft = 300 + 74 / 2 - 288 / 2 + offset;
    const renderedRight = renderedLeft + 288;
    expect(renderedLeft).toBeGreaterThanOrEqual(12);
    expect(renderedRight).toBeLessThanOrEqual(390 - 12);
  });
});

describe('LessonQuiz inline backtick parser', () => {
  it('splits inline backtick spans into code and text segments', () => {
    const segments = parseInlineCodeSegments(
      'Điều gì xảy ra với `s1` sau lệnh `let s2 = s1;`?'
    );
    expect(segments).toEqual([
      { type: 'text', content: 'Điều gì xảy ra với ' },
      { type: 'code', content: 's1' },
      { type: 'text', content: ' sau lệnh ' },
      { type: 'code', content: 'let s2 = s1;' },
      { type: 'text', content: '?' },
    ]);
  });

  it('preserves plain text without backticks and leaves unclosed backticks untouched', () => {
    expect(parseInlineCodeSegments('Không có mã nguồn')).toEqual([
      { type: 'text', content: 'Không có mã nguồn' },
    ]);
    expect(parseInlineCodeSegments('Một dấu ` đơn lẻ')).toEqual([
      { type: 'text', content: 'Một dấu ` đơn lẻ' },
    ]);
  });
});
