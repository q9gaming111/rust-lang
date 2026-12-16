export interface ParsedRustLine {
  text: string;
  hidden: boolean;
  lineNumber: number;
}

export interface ParsedRustCode {
  /** Code displayed by default (hidden `# ` lines removed) */
  visibleCode: string;
  /** Full runnable code sent to Rust Playground (`# ` prefix stripped) */
  fullCode: string;
  /** Whether any hidden lines exist */
  hasHiddenLines: boolean;
  /** Number of hidden lines */
  hiddenLineCount: number;
  /** Structured lines for rendering */
  lines: ParsedRustLine[];
}

/**
 * Check if a line follows mdBook / Rustdoc hidden-line convention:
 * - Optional leading whitespace followed by `# ` (hash + space), OR
 * - Optional leading whitespace followed by `#` alone at end of line.
 * IMPORTANT: Rust attributes like `#[derive(Debug)]` and `#![allow(...)]`
 * are NOT hidden lines because `#` is followed by `[` or `!`.
 */
export function isRustHiddenLine(line: string): boolean {
  return /^\s*#(?:\s|$)/.test(line);
}

/**
 * Strip the leading `# ` (or `#`) marker from a hidden line while preserving indentation.
 */
export function stripRustHiddenPrefix(line: string): string {
  const match = line.match(/^(\s*)#(?:\s(.*)|$)/);
  if (!match) return line;
  const indent = match[1] ?? '';
  const content = match[2] ?? '';
  return indent + content;
}

/**
 * Parse a Rust code snippet containing optional mdBook `# ` hidden boilerplate lines.
 */
export function parseRustHiddenLines(rawCode: string): ParsedRustCode {
  const normalized = rawCode.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '');
  const rawLines = normalized.length === 0 ? [] : normalized.split('\n');

  const lines: ParsedRustLine[] = [];
  const visibleLines: string[] = [];
  const fullLines: string[] = [];
  let hiddenLineCount = 0;

  rawLines.forEach((rawLine, index) => {
    const hidden = isRustHiddenLine(rawLine);
    const cleanText = hidden ? stripRustHiddenPrefix(rawLine) : rawLine;

    if (hidden) {
      hiddenLineCount += 1;
    } else {
      visibleLines.push(rawLine);
    }

    fullLines.push(cleanText);
    lines.push({
      text: cleanText,
      hidden,
      lineNumber: index + 1,
    });
  });

  return {
    visibleCode: visibleLines.join('\n'),
    fullCode: fullLines.join('\n'),
    hasHiddenLines: hiddenLineCount > 0,
    hiddenLineCount,
    lines,
  };
}

/**
 * Detect whether a Rust code snippet should be compiled as a binary or library crate.
 */
export function detectCrateType(code: string): 'bin' | 'lib' {
  return /\b(?:async\s+)?fn\s+main\s*\(/.test(code) ? 'bin' : 'lib';
}

/**
 * Build a fallback URL to open the snippet directly on play.rust-lang.org (Edition 2024).
 */
export function buildPlaygroundUrl(code: string): string {
  const params = new URLSearchParams({
    version: 'stable',
    mode: 'debug',
    edition: '2024',
    code,
  });
  return `https://play.rust-lang.org/?${params.toString()}`;
}
