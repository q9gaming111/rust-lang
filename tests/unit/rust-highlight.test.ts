import { describe, it, expect } from 'vitest';
import {
  rustTokenClass,
  tokenizeRust,
  tokenizeRustLines,
  type RustToken,
} from '@/utils/rust-highlight';

function tokensOfType(tokens: RustToken[], type: RustToken['type']): string[] {
  return tokens.filter((t) => t.type === type).map((t) => t.text);
}

describe('Rust 2024 Syntax Highlighter (tokenizeRust)', () => {
  it('distinguishes lifetimes from character literals accurately', () => {
    const code = `
fn longest<'a, 'b>(x: &'a str, y: &'static str) -> &'a str {
    let ch: char = 'a';
    let esc = '\\n';
    let quote = '\\'';
    let crab = '🦀';
    let uni = '\\u{1F980}';
    let byte = b'x';
    let anon: &'_ str = x;
    'outer: loop {
        break 'outer;
    }
    x
}`;
    const tokens = tokenizeRust(code);

    expect(tokensOfType(tokens, 'lifetime')).toEqual([
      "'a",
      "'b",
      "'a",
      "'static",
      "'a",
      "'_",
      "'outer",
      "'outer",
    ]);
    expect(tokensOfType(tokens, 'str')).toEqual([
      "'a'",
      "'\\n'",
      "'\\''",
      "'🦀'",
      "'\\u{1F980}'",
      "b'x'",
    ]);
  });

  it('highlights macros ending with ! without confusing != operator', () => {
    const code = `
let v = vec![1, 2, 3];
if a != b {
    println!("v = {:?}", v);
    let s = format!("{}", a);
    assert_eq!(s.len(), 1);
    dbg!(v);
    panic!("boom");
}`;
    const tokens = tokenizeRust(code);

    expect(tokensOfType(tokens, 'macro')).toEqual([
      'vec!',
      'println!',
      'format!',
      'assert_eq!',
      'dbg!',
      'panic!',
    ]);
    expect(tokensOfType(tokens, 'op')).toContain('!=');
  });

  it('highlights regular, escaped, raw, byte, and C strings', () => {
    const code = [
      'let s1 = "xin chào \\"Rust\\"";',
      'let s2 = r"C:\\Users\\rust";',
      'let s3 = r#"hello "world" # not end"#;',
      'let s4 = r##"nested "# inside"##;',
      'let s5 = b"bytes";',
      'let s6 = br#"raw bytes"#;',
      'let s7 = c"cstr";',
      'let s8 = cr#"raw cstr"#;',
      'let r#match = 10;',
    ].join('\n');

    const tokens = tokenizeRust(code);
    expect(tokensOfType(tokens, 'str')).toEqual([
      '"xin chào \\"Rust\\""',
      'r"C:\\Users\\rust"',
      'r#"hello "world" # not end"#',
      'r##"nested "# inside"##',
      'b"bytes"',
      'br#"raw bytes"#',
      'c"cstr"',
      'cr#"raw cstr"#',
    ]);
    // Raw identifier `r#match` must not be misclassified as raw string or control keyword
    expect(tokensOfType(tokens, 'kw-ctrl')).toEqual([]);
  });

  it('handles line comments, doc comments, and nested block comments', () => {
    const code = [
      '//! Module doc comment',
      '/// Item doc comment',
      '// Regular comment with fn let "str"',
      'let x = /* outer /* inner */ still outer */ 42;',
    ].join('\n');

    const tokens = tokenizeRust(code);
    expect(tokensOfType(tokens, 'comment')).toEqual([
      '//! Module doc comment',
      '/// Item doc comment',
      '// Regular comment with fn let "str"',
      '/* outer /* inner */ still outer */',
    ]);
    expect(tokensOfType(tokens, 'num')).toEqual(['42']);
  });

  it('separates declaration keywords from control-flow keywords', () => {
    const code = `
pub async fn process(mut items: Vec<i32>) -> Option<i32> {
    for item in items {
        if item > 10 {
            return Some(item);
        } else {
            continue;
        }
    }
    match true {
        false => None,
        true => {
            while false {
                break;
            }
            loop {
                break None;
            }
        }
    }
}`;
    const tokens = tokenizeRust(code);
    expect(tokensOfType(tokens, 'kw')).toEqual([
      'pub',
      'async',
      'fn',
      'mut',
      'in',
      'true',
      'false',
      'true',
      'false',
    ]);
    expect(tokensOfType(tokens, 'kw-ctrl')).toEqual([
      'for',
      'if',
      'return',
      'else',
      'continue',
      'match',
      'while',
      'break',
      'loop',
      'break',
    ]);
  });

  it('highlights primitive types, standard library types, PascalCase types, and functions', () => {
    const code = `
const MAX_POINTS: u32 = 100_000;
struct UserProfile<T> {
    name: String,
    score: f64,
    data: Option<Result<Vec<T>, Box<str>>>,
}
fn build_profile(raw: &str) -> UserProfile<usize> {
    let n = raw.trim().parse::<usize>().unwrap_or(0);
    UserProfile { name: String::from(raw), score: 1.5, data: Some(Ok(Vec::new())) }
}`;
    const tokens = tokenizeRust(code);

    expect(tokensOfType(tokens, 'type')).toEqual([
      'u32',
      'UserProfile',
      'T',
      'String',
      'f64',
      'Option',
      'Result',
      'Vec',
      'T',
      'Box',
      'str',
      'str',
      'UserProfile',
      'usize',
      'usize',
      'UserProfile',
      'String',
      'Some',
      'Ok',
      'Vec',
    ]);
    // ALL_CAPS constant should NOT be treated as a type
    expect(tokensOfType(tokens, 'type')).not.toContain('MAX_POINTS');
    expect(tokensOfType(tokens, 'fn')).toEqual([
      'build_profile',
      'trim',
      'parse',
      'unwrap_or',
      'from',
      'new',
    ]);
  });

  it('highlights outer and inner attributes, numbers, and operators', () => {
    const code = `
#![allow(unused)]
#[derive(Debug, Clone)]
#[cfg(feature = "demo")]
fn calc() -> bool {
    let a = 1_000_000u64;
    let b = 0xff_u8;
    let c = 0b1010_0101;
    let d = 0o755;
    let e = 3.14_f64;
    let f = 1.5e-3;
    for i in 0..=10 {
        let _ = a >= 1 && b <= 255 || i == 5;
    }
    true
}`;
    const tokens = tokenizeRust(code);

    expect(tokensOfType(tokens, 'attr')).toEqual([
      '#!\[allow(unused)\]',
      '#[derive(Debug, Clone)]',
      '#[cfg(feature = "demo")]',
    ]);
    expect(tokensOfType(tokens, 'num')).toEqual([
      '1_000_000u64',
      '0xff_u8',
      '0b1010_0101',
      '0o755',
      '3.14_f64',
      '1.5e-3',
      '0',
      '10',
      '1',
      '255',
      '5',
    ]);
    expect(tokensOfType(tokens, 'op')).toEqual(
      expect.arrayContaining(['->', '=', '..=', '>=', '&&', '<=', '||', '=='])
    );
  });

  it('is 100% lossless for tokenizeRust and tokenizeRustLines across multi-line constructs', () => {
    const complexRust = `#![allow(dead_code)]
#[derive(Debug)]
struct Wrapper<'a> {
    /* multi-line
       /* nested */
       block comment */
    text: &'a str,
}

fn main() {
    let raw = r#"line 1
line 2 "quoted""#;
    let c = '🦀';
    for idx in 0..=3 {
        println!("{idx}: {raw} {c}");
    }
}
`;

    const tokens = tokenizeRust(complexRust);
    expect(tokens.map((t) => t.text).join('')).toBe(complexRust);

    const lines = tokenizeRustLines(complexRust);
    const reconstructed = lines
      .map((line) => line.map((t) => t.text).join(''))
      .join('\n');
    expect(reconstructed).toBe(complexRust);

    // Ensure multi-line block comment lines all carry `comment` type
    expect(lines[3].some((t) => t.type === 'comment')).toBe(true);
    expect(lines[4].some((t) => t.type === 'comment')).toBe(true);
    expect(lines[5].some((t) => t.type === 'comment')).toBe(true);
    // Ensure multi-line raw string continuation line carries `str` type
    expect(lines[11].some((t) => t.type === 'str')).toBe(true);
  });

  it('maps token types to expected CSS classes', () => {
    expect(rustTokenClass('kw')).toBe('tok-kw');
    expect(rustTokenClass('kw-ctrl')).toBe('tok-kw-ctrl');
    expect(rustTokenClass('type')).toBe('tok-type');
    expect(rustTokenClass('macro')).toBe('tok-macro');
    expect(rustTokenClass('fn')).toBe('tok-fn');
    expect(rustTokenClass('str')).toBe('tok-str');
    expect(rustTokenClass('lifetime')).toBe('tok-lifetime');
    expect(rustTokenClass('attr')).toBe('tok-attr');
    expect(rustTokenClass('num')).toBe('tok-num');
    expect(rustTokenClass('op')).toBe('tok-op');
    expect(rustTokenClass('comment')).toBe('tok-comment');
    expect(rustTokenClass('plain')).toBeUndefined();
  });
});
