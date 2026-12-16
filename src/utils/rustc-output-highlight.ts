export type RustcSegmentType =
  | 'error'
  | 'warning'
  | 'info'
  | 'loc'
  | 'gutter'
  | 'caret-err'
  | 'caret-warn'
  | 'msg'
  | 'plain';

export interface RustcSegment {
  type: RustcSegmentType;
  text: string;
}

export interface RustcHighlightedLine {
  segments: RustcSegment[];
}

type DiagnosticContext = 'error' | 'warning' | 'info' | 'neutral';

/**
 * Lossless parser & colorizer for `rustc` / Cargo stderr output.
 * Produces structured lines/segments to be rendered with React `<span>` elements.
 * Joining all line segments with `\n` reproduces the original input string 1:1.
 */
export function tokenizeRustcOutput(stderr: string): RustcHighlightedLine[] {
  const rawLines = stderr.split('\n');
  let context: DiagnosticContext = 'neutral';

  return rawLines.map((line): RustcHighlightedLine => {
    if (line.length === 0) {
      return { segments: [] };
    }

    // 1. Primary error header: `error[E0382]: borrow of moved value: ...` or `error: ...`
    const errorMatch = line.match(/^(error(?:\[[^\]]+\])?:)([\s\S]*)$/);
    if (errorMatch) {
      context = 'error';
      const segments: RustcSegment[] = [{ type: 'error', text: errorMatch[1] }];
      if (errorMatch[2]) {
        segments.push({ type: 'msg', text: errorMatch[2] });
      }
      return { segments };
    }

    // 2. Runtime panic line: `thread 'main' panicked at ...`
    const panicMatch = line.match(/^(thread\s+'[^']+'\s+panicked at)([\s\S]*)$/);
    if (panicMatch) {
      context = 'error';
      const segments: RustcSegment[] = [{ type: 'error', text: panicMatch[1] }];
      if (panicMatch[2]) {
        segments.push({ type: 'msg', text: panicMatch[2] });
      }
      return { segments };
    }

    // 3. Warning header: `warning: ...` or `warning[...]: ...`
    const warningMatch = line.match(/^(warning(?:\[[^\]]+\])?:)([\s\S]*)$/);
    if (warningMatch) {
      context = 'warning';
      const segments: RustcSegment[] = [{ type: 'warning', text: warningMatch[1] }];
      if (warningMatch[2]) {
        segments.push({ type: 'msg', text: warningMatch[2] });
      }
      return { segments };
    }

    // 4. Standalone `note:` or `help:` header
    const noteHelpMatch = line.match(/^(\s*)(note:|help:)([\s\S]*)$/);
    if (noteHelpMatch) {
      const segments: RustcSegment[] = [];
      if (noteHelpMatch[1]) {
        segments.push({ type: 'plain', text: noteHelpMatch[1] });
      }
      segments.push({ type: 'info', text: noteHelpMatch[2] });
      if (noteHelpMatch[3]) {
        segments.push({ type: 'plain', text: noteHelpMatch[3] });
      }
      return { segments };
    }

    // 5. Indented `= note:` or `= help:` gutter line
    const eqInfoMatch = line.match(/^(\s*=\s*)(note:|help:)([\s\S]*)$/);
    if (eqInfoMatch) {
      const segments: RustcSegment[] = [
        { type: 'gutter', text: eqInfoMatch[1] },
        { type: 'info', text: eqInfoMatch[2] },
      ];
      if (eqInfoMatch[3]) {
        segments.push({ type: 'plain', text: eqInfoMatch[3] });
      }
      return { segments };
    }

    // 6. Source location pointer: `  --> src/main.rs:5:20` or `  ::: src/main.rs:1:1`
    const locMatch = line.match(/^(\s*)((?:-->|:::)[\s\S]*)$/);
    if (locMatch) {
      const segments: RustcSegment[] = [];
      if (locMatch[1]) {
        segments.push({ type: 'plain', text: locMatch[1] });
      }
      segments.push({ type: 'loc', text: locMatch[2] });
      return { segments };
    }

    // 7. Code snippet / diagnostic gutter line: `  |`, `4 | ...`, `  |     ^^^^ message`
    const gutterMatch = line.match(/^(\s*(?:\d+|\.{3})?\s*\|)([\s\S]*)$/);
    if (gutterMatch) {
      const gutterPrefix = gutterMatch[1];
      const rest = gutterMatch[2];
      const segments: RustcSegment[] = [{ type: 'gutter', text: gutterPrefix }];

      if (rest.length > 0) {
        // Check for caret / underline annotation lines (e.g. `     ^^^^ value borrowed here`, `   --- move occurs`)
        // Only treat as annotation line when gutter has no line number (e.g. `   |`)
        const hasLineNumber = /\d/.test(gutterPrefix);
        if (!hasLineNumber) {
          const caretMatch = rest.match(/^(\s*)((?:\^+|-(?=-|\s|$)-*|~+)[\s\S]*)$/);
          if (caretMatch) {
            if (caretMatch[1]) {
              segments.push({ type: 'plain', text: caretMatch[1] });
            }
            segments.push({
              type: context === 'warning' ? 'caret-warn' : 'caret-err',
              text: caretMatch[2],
            });
            return { segments };
          }
        }
        segments.push({ type: 'plain', text: rest });
      }
      return { segments };
    }

    // 8. Cargo build progress lines (`   Compiling ...`, `    Finished ...`, `     Running ...`)
    const cargoMatch = line.match(/^(\s*)(Compiling|Finished|Running|Checking|Updating)(\s[\s\S]*)$/);
    if (cargoMatch) {
      const segments: RustcSegment[] = [];
      if (cargoMatch[1]) {
        segments.push({ type: 'plain', text: cargoMatch[1] });
      }
      segments.push({ type: 'info', text: cargoMatch[2] });
      segments.push({ type: 'plain', text: cargoMatch[3] });
      return { segments };
    }

    return { segments: [{ type: 'plain', text: line }] };
  });
}

/**
 * Map a RustcSegmentType to its CSS class name (or undefined for plain text).
 */
export function rustcSegmentClass(type: RustcSegmentType): string | undefined {
  return type === 'plain' ? undefined : `rustc-${type}`;
}
