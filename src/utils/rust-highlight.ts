export type RustTokenType =
  | 'kw'
  | 'kw-ctrl'
  | 'type'
  | 'macro'
  | 'fn'
  | 'str'
  | 'lifetime'
  | 'attr'
  | 'num'
  | 'op'
  | 'comment'
  | 'plain';

export interface RustToken {
  type: RustTokenType;
  text: string;
}

const CTRL_KEYWORDS = new Set<string>([
  'if',
  'else',
  'match',
  'loop',
  'while',
  'for',
  'break',
  'continue',
  'return',
  'yield',
]);

const KEYWORDS = new Set<string>([
  'fn',
  'let',
  'mut',
  'const',
  'static',
  'struct',
  'enum',
  'trait',
  'impl',
  'type',
  'pub',
  'mod',
  'use',
  'as',
  'where',
  'ref',
  'move',
  'async',
  'await',
  'unsafe',
  'extern',
  'crate',
  'self',
  'Self',
  'super',
  'dyn',
  'in',
  'true',
  'false',
  'gen',
  'union',
  'macro_rules',
  'default',
  'raw',
  'try',
  'box',
  'become',
  'abstract',
  'final',
  'override',
  'typeof',
  'virtual',
  'priv',
  'do',
]);

const BUILTIN_TYPES = new Set<string>([
  // Primitives
  'i8',
  'i16',
  'i32',
  'i64',
  'i128',
  'isize',
  'u8',
  'u16',
  'u32',
  'u64',
  'u128',
  'usize',
  'f32',
  'f64',
  'bool',
  'char',
  'str',
  // Standard library prelude & common types/variants
  'String',
  'Option',
  'Result',
  'Vec',
  'Box',
  'Rc',
  'Arc',
  'Cell',
  'RefCell',
  'Mutex',
  'RwLock',
  'Pin',
  'Cow',
  'HashMap',
  'HashSet',
  'BTreeMap',
  'BTreeSet',
  'VecDeque',
  'LinkedList',
  'BinaryHeap',
  'Some',
  'None',
  'Ok',
  'Err',
  'Ordering',
  'Path',
  'PathBuf',
  'OsStr',
  'OsString',
  'CString',
  'CStr',
  'Duration',
  'Instant',
  'PhantomData',
  'Range',
  'Fn',
  'FnMut',
  'FnOnce',
  'Copy',
  'Clone',
  'Debug',
  'Display',
  'Default',
  'Drop',
  'Send',
  'Sync',
  'Sized',
  'Unpin',
  'Iterator',
  'IntoIterator',
  'From',
  'Into',
  'TryFrom',
  'TryInto',
  'AsRef',
  'AsMut',
  'Deref',
  'DerefMut',
  'PartialEq',
  'Eq',
  'PartialOrd',
  'Ord',
  'Hash',
  'Future',
  'Stream',
]);

const NUMERIC_SUFFIXES = [
  'isize',
  'usize',
  'i128',
  'u128',
  'i64',
  'u64',
  'f64',
  'i32',
  'u32',
  'f32',
  'i16',
  'u16',
  'i8',
  'u8',
];

const INT_SUFFIXES = [
  'isize',
  'usize',
  'i128',
  'u128',
  'i64',
  'u64',
  'i32',
  'u32',
  'i16',
  'u16',
  'i8',
  'u8',
];

const MULTI_CHAR_OPS = [
  '..=',
  '<<=',
  '>>=',
  '...',
  '->',
  '=>',
  '::',
  '..',
  '==',
  '!=',
  '<=',
  '>=',
  '&&',
  '||',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '&=',
  '|=',
  '^=',
  '<<',
  '>>',
];

const SINGLE_CHAR_OPS = new Set<string>([
  '&',
  '*',
  '?',
  '+',
  '-',
  '/',
  '%',
  '=',
  '!',
  '<',
  '>',
  '|',
  '^',
]);

function isIdentStart(ch: string | undefined): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) || // A-Z
    (code >= 97 && code <= 122) || // a-z
    code === 95 // _
  );
}

function isIdentPart(ch: string | undefined): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 95
  );
}

function isDigit(ch: string | undefined): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 48 && code <= 57;
}

function isHexDigit(ch: string | undefined): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 70) ||
    (code >= 97 && code <= 102)
  );
}

function isPascalType(word: string): boolean {
  if (BUILTIN_TYPES.has(word)) return true;
  if (word.length === 1) {
    const c = word.charCodeAt(0);
    return c >= 65 && c <= 90;
  }
  return /^[A-Z][A-Za-z0-9_]*$/.test(word) && /[a-z]/.test(word);
}

/**
 * Try to match a Rust raw string literal: r"...", r#"..."#, br#"..."#, cr#"..."#.
 * Returns the end index (exclusive) if matched, or -1 otherwise.
 */
function matchRawString(code: string, start: number): number {
  const len = code.length;
  let pos = start;

  if (
    (code[pos] === 'b' || code[pos] === 'c') &&
    code[pos + 1] === 'r'
  ) {
    pos += 2;
  } else if (code[pos] === 'r') {
    pos += 1;
  } else {
    return -1;
  }

  let hashCount = 0;
  while (pos < len && code[pos] === '#') {
    hashCount += 1;
    pos += 1;
  }

  if (code[pos] !== '"') {
    return -1;
  }

  pos += 1; // skip opening quote
  while (pos < len) {
    if (code[pos] === '"') {
      let closingHashes = 0;
      while (
        closingHashes < hashCount &&
        pos + 1 + closingHashes < len &&
        code[pos + 1 + closingHashes] === '#'
      ) {
        closingHashes += 1;
      }
      if (closingHashes === hashCount) {
        return pos + 1 + hashCount;
      }
    }
    pos += 1;
  }

  return len;
}

/**
 * Scan a standard quoted string literal starting at the opening `"`.
 * Returns end index (exclusive).
 */
function scanQuotedString(code: string, quotePos: number): number {
  const len = code.length;
  let pos = quotePos + 1;
  while (pos < len) {
    const ch = code[pos];
    if (ch === '\\') {
      pos += 2;
      continue;
    }
    if (ch === '"') {
      return pos + 1;
    }
    pos += 1;
  }
  return len;
}

/**
 * Try to match a Rust character literal (`'a'`, `'\n'`, `'\''`, `'\u{1F980}'`, `'🦀'`)
 * starting at the opening `'`.
 * Returns end index (exclusive) if it is a valid char literal, or -1 (so lifetime matching runs).
 */
function matchCharLiteral(code: string, start: number): number {
  const len = code.length;
  if (code[start] !== "'" || start + 2 >= len) return -1;

  const next = code[start + 1];
  if (next === "'" || next === '\n' || next === '\r') return -1;

  if (next === '\\') {
    const esc = code[start + 2];
    if (!esc || esc === '\n' || esc === '\r') return -1;

    // Unicode escape: '\u{...}'
    if (esc === 'u' && code[start + 3] === '{') {
      let pos = start + 4;
      let hasHex = false;
      while (pos < len && (isHexDigit(code[pos]) || code[pos] === '_')) {
        if (isHexDigit(code[pos])) hasHex = true;
        pos += 1;
      }
      if (hasHex && code[pos] === '}' && code[pos + 1] === "'") {
        return pos + 2;
      }
      return -1;
    }

    // Hex escape: '\x7f'
    if (
      esc === 'x' &&
      isHexDigit(code[start + 3]) &&
      isHexDigit(code[start + 4]) &&
      code[start + 5] === "'"
    ) {
      return start + 6;
    }

    // Single-character escape: '\n', '\t', '\r', '\\', '\'', '\"', '\0'
    if (code[start + 3] === "'") {
      return start + 4;
    }

    return -1;
  }

  // Regular single Unicode scalar value (handle UTF-16 surrogate pairs like '🦀')
  const cp = code.codePointAt(start + 1);
  if (cp === undefined) return -1;
  const charLen = cp > 0xffff ? 2 : 1;
  if (code[start + 1 + charLen] === "'") {
    return start + 2 + charLen;
  }

  return -1;
}

/**
 * Try to match a nested Rust block comment (supports nested delimiters).
 */
function scanBlockComment(code: string, start: number): number {
  const len = code.length;
  let pos = start + 2;
  let depth = 1;

  while (pos < len && depth > 0) {
    if (code[pos] === '/' && code[pos + 1] === '*') {
      depth += 1;
      pos += 2;
    } else if (code[pos] === '*' && code[pos + 1] === '/') {
      depth -= 1;
      pos += 2;
    } else {
      pos += 1;
    }
  }

  return pos;
}

/**
 * Scan a Rust attribute `#[...]` or `#![...]` with balanced brackets.
 */
function scanAttribute(code: string, start: number): number {
  const len = code.length;
  let pos = code[start + 1] === '!' ? start + 3 : start + 2; // right after '['
  let depth = 1;

  while (pos < len && depth > 0) {
    const ch = code[pos];

    if (ch === '/' && code[pos + 1] === '/') {
      while (pos < len && code[pos] !== '\n') pos += 1;
      continue;
    }
    if (ch === '/' && code[pos + 1] === '*') {
      pos = scanBlockComment(code, pos);
      continue;
    }
    if (ch === '"') {
      pos = scanQuotedString(code, pos);
      continue;
    }
    if (ch === 'r' || ch === 'b' || ch === 'c') {
      const rawEnd = matchRawString(code, pos);
      if (rawEnd !== -1) {
        pos = rawEnd;
        continue;
      }
    }

    if (ch === '[') {
      depth += 1;
    } else if (ch === ']') {
      depth -= 1;
    }
    pos += 1;
  }

  return pos;
}

function matchSuffix(code: string, pos: number, suffixes: string[]): number {
  for (const suffix of suffixes) {
    if (
      code.startsWith(suffix, pos) &&
      !isIdentPart(code[pos + suffix.length])
    ) {
      return pos + suffix.length;
    }
  }
  return pos;
}

function scanNumber(code: string, start: number): number {
  const len = code.length;
  let pos = start;

  // Radix-prefixed integers: 0x, 0b, 0o
  if (code[pos] === '0' && pos + 1 < len) {
    const radix = code[pos + 1];
    if (radix === 'x' || radix === 'X') {
      pos += 2;
      while (pos < len && (isHexDigit(code[pos]) || code[pos] === '_')) {
        pos += 1;
      }
      return matchSuffix(code, pos, INT_SUFFIXES);
    }
    if (radix === 'b' || radix === 'B') {
      pos += 2;
      while (pos < len && (code[pos] === '0' || code[pos] === '1' || code[pos] === '_')) {
        pos += 1;
      }
      return matchSuffix(code, pos, INT_SUFFIXES);
    }
    if (radix === 'o' || radix === 'O') {
      pos += 2;
      while (
        pos < len &&
        ((code.charCodeAt(pos) >= 48 && code.charCodeAt(pos) <= 55) ||
          code[pos] === '_')
      ) {
        pos += 1;
      }
      return matchSuffix(code, pos, INT_SUFFIXES);
    }
  }

  // Decimal integer part
  while (pos < len && (isDigit(code[pos]) || code[pos] === '_')) {
    pos += 1;
  }

  // Fractional part (avoid consuming `..` range operator or `.method()`)
  if (code[pos] === '.' && isDigit(code[pos + 1])) {
    pos += 1;
    while (pos < len && (isDigit(code[pos]) || code[pos] === '_')) {
      pos += 1;
    }
  }

  // Exponent part
  if (code[pos] === 'e' || code[pos] === 'E') {
    let expPos = pos + 1;
    if (code[expPos] === '+' || code[expPos] === '-') {
      expPos += 1;
    }
    let hasDigits = false;
    while (expPos < len && (isDigit(code[expPos]) || code[expPos] === '_')) {
      if (isDigit(code[expPos])) hasDigits = true;
      expPos += 1;
    }
    if (hasDigits) {
      pos = expPos;
    }
  }

  return matchSuffix(code, pos, NUMERIC_SUFFIXES);
}

/**
 * Pure TypeScript Rust 2024 lossless tokenizer.
 * Concatenating `token.text` for all returned tokens always equals the exact input string.
 */
export function tokenizeRust(code: string): RustToken[] {
  const tokens: RustToken[] = [];
  const len = code.length;
  let i = 0;
  let prevSignificant = '';

  const pushToken = (type: RustTokenType, text: string) => {
    if (!text) return;
    if (type !== 'comment' && !/^\s+$/.test(text)) {
      prevSignificant = text;
    }
    const last = tokens[tokens.length - 1];
    if (type === 'plain' && last && last.type === 'plain') {
      last.text += text;
    } else {
      tokens.push({ type, text });
    }
  };

  while (i < len) {
    const ch = code[i];

    // 1. Line comment (//, ///, //!)
    if (ch === '/' && code[i + 1] === '/') {
      let end = i + 2;
      while (end < len && code[end] !== '\n') {
        end += 1;
      }
      pushToken('comment', code.slice(i, end));
      i = end;
      continue;
    }

    // 2. Nested block comment (/* ... */)
    if (ch === '/' && code[i + 1] === '*') {
      const end = scanBlockComment(code, i);
      pushToken('comment', code.slice(i, end));
      i = end;
      continue;
    }

    // 3. Attributes (#[...] or #![...])
    if (
      ch === '#' &&
      (code[i + 1] === '[' || (code[i + 1] === '!' && code[i + 2] === '['))
    ) {
      const end = scanAttribute(code, i);
      pushToken('attr', code.slice(i, end));
      i = end;
      continue;
    }

    // 4. Raw strings (r"...", r#"..."#, br#"..."#, cr#"..."#)
    if (ch === 'r' || ch === 'b' || ch === 'c') {
      const rawEnd = matchRawString(code, i);
      if (rawEnd !== -1) {
        pushToken('str', code.slice(i, rawEnd));
        i = rawEnd;
        continue;
      }
    }

    // 5. Raw identifiers (r#match, r#gen)
    if (ch === 'r' && code[i + 1] === '#' && isIdentStart(code[i + 2])) {
      let end = i + 3;
      while (end < len && isIdentPart(code[end])) {
        end += 1;
      }
      pushToken('plain', code.slice(i, end));
      i = end;
      continue;
    }

    // 6. Byte/C strings (b"...", c"...")
    if ((ch === 'b' || ch === 'c') && code[i + 1] === '"') {
      const end = scanQuotedString(code, i + 1);
      pushToken('str', code.slice(i, end));
      i = end;
      continue;
    }

    // 7. Byte char literal (b'x', b'\n')
    if (ch === 'b' && code[i + 1] === "'") {
      const charEnd = matchCharLiteral(code, i + 1);
      if (charEnd !== -1) {
        pushToken('str', code.slice(i, charEnd));
        i = charEnd;
        continue;
      }
    }

    // 8. Normal string literal ("...")
    if (ch === '"') {
      const end = scanQuotedString(code, i);
      pushToken('str', code.slice(i, end));
      i = end;
      continue;
    }

    // 9. Char literal ('a', '\n', '\u{...}') vs Lifetime ('a, 'static, '_)
    if (ch === "'") {
      const charEnd = matchCharLiteral(code, i);
      if (charEnd !== -1) {
        pushToken('str', code.slice(i, charEnd));
        i = charEnd;
        continue;
      }
      if (isIdentStart(code[i + 1])) {
        let end = i + 2;
        while (end < len && isIdentPart(code[end])) {
          end += 1;
        }
        pushToken('lifetime', code.slice(i, end));
        i = end;
        continue;
      }
      pushToken('plain', ch);
      i += 1;
      continue;
    }

    // 10. Numbers (decimal, hex, binary, octal, floats, suffixes)
    if (isDigit(ch)) {
      const end = scanNumber(code, i);
      pushToken('num', code.slice(i, end));
      i = end;
      continue;
    }

    // 11. Identifiers, macros, keywords, types, functions
    if (isIdentStart(ch)) {
      let end = i + 1;
      while (end < len && isIdentPart(code[end])) {
        end += 1;
      }
      const word = code.slice(i, end);

      // Macro invocation (e.g. println!, format!, vec!, assert_eq!, dbg!)
      if (code[end] === '!' && code[end + 1] !== '=') {
        pushToken('macro', code.slice(i, end + 1));
        i = end + 1;
        continue;
      }

      if (CTRL_KEYWORDS.has(word)) {
        pushToken('kw-ctrl', word);
      } else if (KEYWORDS.has(word)) {
        pushToken('kw', word);
      } else if (prevSignificant === 'fn') {
        pushToken('fn', word);
      } else if (isPascalType(word)) {
        pushToken('type', word);
      } else {
        // Look ahead for function/method call `foo(` or turbofish `foo::<T>(`
        let look = end;
        while (look < len && (code[look] === ' ' || code[look] === '\t')) {
          look += 1;
        }
        if (code[look] === '(' || code.startsWith('::<', look)) {
          pushToken('fn', word);
        } else {
          pushToken('plain', word);
        }
      }

      i = end;
      continue;
    }

    // 12. Operators
    let matchedOp = '';
    for (const op of MULTI_CHAR_OPS) {
      if (code.startsWith(op, i)) {
        matchedOp = op;
        break;
      }
    }
    if (matchedOp) {
      pushToken('op', matchedOp);
      i += matchedOp.length;
      continue;
    }
    if (SINGLE_CHAR_OPS.has(ch)) {
      pushToken('op', ch);
      i += 1;
      continue;
    }

    // 13. Whitespace, punctuation, and other characters
    pushToken('plain', ch);
    i += 1;
  }

  return tokens;
}

/**
 * Tokenize Rust source code into per-line token arrays, preserving multi-line
 * tokens (such as block comments or multi-line strings) accurately across line breaks.
 */
export function tokenizeRustLines(code: string): RustToken[][] {
  const tokens = tokenizeRust(code);
  const lines: RustToken[][] = [[]];

  for (const token of tokens) {
    if (!token.text.includes('\n')) {
      lines[lines.length - 1].push(token);
      continue;
    }

    const parts = token.text.split('\n');
    parts.forEach((part, idx) => {
      if (idx > 0) {
        lines.push([]);
      }
      if (part.length > 0) {
        lines[lines.length - 1].push({ type: token.type, text: part });
      }
    });
  }

  return lines;
}

/**
 * Map a RustTokenType to its CSS class name (or undefined for plain text).
 */
export function rustTokenClass(type: RustTokenType): string | undefined {
  return type === 'plain' ? undefined : `tok-${type}`;
}
