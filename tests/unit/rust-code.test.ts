import { describe, expect, it } from 'vitest';
import {
  buildPlaygroundUrl,
  detectCrateType,
  isRustHiddenLine,
  parseRustHiddenLines,
  stripRustHiddenPrefix,
} from '@/utils/rust-code';

describe('RustCodeBlock hidden `# ` line parser', () => {
  it('detects mdBook hidden lines while ignoring Rust attributes (#[...] and #![...])', () => {
    expect(isRustHiddenLine('# fn main() {')).toBe(true);
    expect(isRustHiddenLine('    # let helper = 1;')).toBe(true);
    expect(isRustHiddenLine('#')).toBe(true);
    expect(isRustHiddenLine('  #')).toBe(true);

    // Rust attributes MUST NOT be treated as hidden lines
    expect(isRustHiddenLine('#[derive(Debug, Clone)]')).toBe(false);
    expect(isRustHiddenLine('#![allow(dead_code)]')).toBe(false);
    expect(isRustHiddenLine('let x = 5;')).toBe(false);
  });

  it('strips `# ` prefix while preserving leading indentation', () => {
    expect(stripRustHiddenPrefix('# fn main() {')).toBe('fn main() {');
    expect(stripRustHiddenPrefix('    # let x = 10;')).toBe('    let x = 10;');
    expect(stripRustHiddenPrefix('#')).toBe('');
  });

  it('separates visibleCode and fullCode properly for Playground execution', () => {
    const raw = `# fn main() {
let s1 = String::from("hello");
let s2 = s1.clone();
println!("{s1}, {s2}");
# }`;

    const parsed = parseRustHiddenLines(raw);

    expect(parsed.hasHiddenLines).toBe(true);
    expect(parsed.hiddenLineCount).toBe(2);
    expect(parsed.visibleCode).toBe(
      `let s1 = String::from("hello");\nlet s2 = s1.clone();\nprintln!("{s1}, {s2}");`
    );
    expect(parsed.fullCode).toBe(
      `fn main() {\nlet s1 = String::from("hello");\nlet s2 = s1.clone();\nprintln!("{s1}, {s2}");\n}`
    );
  });

  it('keeps #[derive(Debug)] visible in both visibleCode and fullCode', () => {
    const raw = `#[derive(Debug)]
struct Point {
    x: i32,
}
# fn main() {
let p = Point { x: 1 };
println!("{p:?}");
# }`;

    const parsed = parseRustHiddenLines(raw);
    expect(parsed.hiddenLineCount).toBe(2);
    expect(parsed.visibleCode).toContain('#[derive(Debug)]');
    expect(parsed.fullCode).toContain('#[derive(Debug)]');
  });

  it('handles snippets without any hidden lines', () => {
    const raw = `fn main() {\n    println!("Xin chào!");\n}`;
    const parsed = parseRustHiddenLines(raw);
    expect(parsed.hasHiddenLines).toBe(false);
    expect(parsed.hiddenLineCount).toBe(0);
    expect(parsed.visibleCode).toBe(raw);
    expect(parsed.fullCode).toBe(raw);
  });

  it('detects bin vs lib crate type and builds Edition 2024 playground URL', () => {
    expect(detectCrateType('fn main() { println!("hi"); }')).toBe('bin');
    expect(detectCrateType('async fn main() {}')).toBe('bin');
    expect(detectCrateType('pub fn add(a: i32, b: i32) -> i32 { a + b }')).toBe('lib');

    const url = buildPlaygroundUrl('fn main() {}');
    expect(url).toContain('https://play.rust-lang.org/');
    expect(url).toContain('edition=2024');
  });
});
