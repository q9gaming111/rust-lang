import { describe, it, expect } from 'vitest';
import {
  rustcSegmentClass,
  tokenizeRustcOutput,
} from '@/utils/rustc-output-highlight';

const SAMPLE_BORROW_ERROR = `   Compiling playground v0.0.1 (/playground)
error[E0382]: borrow of moved value: \`s1\`
 --> src/main.rs:5:20
  |
2 |     let s1 = String::from("xin chào");
  |         -- move occurs because \`s1\` has type \`String\`, which does not implement the \`Copy\` trait
3 |     let s2 = s1;
  |              -- value moved here
4 |
5 |     println!("{s1}, world!");
  |                    ^^^^ value borrowed here after move
  |
  = note: this error originates in the macro \`println\` (in Nightly builds, run with -Z macro-backtrace for more info)
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let s2 = s1.clone();
  |                ++++++++

For more information about this error, try \`rustc --explain E0382\`.
error: could not compile \`playground\` (bin "playground") due to 1 previous error`;

const SAMPLE_WARNING = `warning: unused variable: \`x\`
 --> src/main.rs:2:9
  |
2 |     let x = 5;
  |         ^ help: if this is intentional, prefix it with an underscore: \`_x\`
  |
  = note: \`#[warn(unused_variables)]\` on by default`;

describe('rustc stderr output colorizer (tokenizeRustcOutput)', () => {
  it('classifies error[E0382], locations, gutters, carets, notes, and help lines', () => {
    const lines = tokenizeRustcOutput(SAMPLE_BORROW_ERROR);

    // Line 0: Cargo Compiling
    expect(lines[0].segments).toContainEqual({ type: 'info', text: 'Compiling' });

    // Line 1: error[E0382]: ...
    expect(lines[1].segments[0]).toEqual({ type: 'error', text: 'error[E0382]:' });
    expect(lines[1].segments[1]?.type).toBe('msg');

    // Line 2: --> src/main.rs:5:20
    expect(lines[2].segments).toContainEqual({
      type: 'loc',
      text: '--> src/main.rs:5:20',
    });

    // Line 3: empty gutter `  |`
    expect(lines[3].segments).toEqual([{ type: 'gutter', text: '  |' }]);

    // Line 4: numbered source line `2 |     let s1 = ...`
    expect(lines[4].segments[0]).toEqual({ type: 'gutter', text: '2 |' });

    // Line 5: secondary underline `-- move occurs...` in error context
    expect(lines[5].segments[0]).toEqual({ type: 'gutter', text: '  |' });
    expect(lines[5].segments.some((s) => s.type === 'caret-err' && s.text.startsWith('-- move occurs'))).toBe(true);

    // Line 10: primary caret `^^^^ value borrowed here after move`
    expect(lines[10].segments[0]).toEqual({ type: 'gutter', text: '  |' });
    expect(
      lines[10].segments.some(
        (s) => s.type === 'caret-err' && s.text.includes('^^^^ value borrowed here after move')
      )
    ).toBe(true);

    // Line 12: `  = note:`
    expect(lines[12].segments).toEqual(
      expect.arrayContaining([
        { type: 'gutter', text: '  = ' },
        { type: 'info', text: 'note:' },
      ])
    );

    // Line 13: `help:`
    expect(lines[13].segments[0]).toEqual({ type: 'info', text: 'help:' });

    // Last line: `error:` summary
    const lastLine = lines[lines.length - 1];
    expect(lastLine.segments[0]).toEqual({ type: 'error', text: 'error:' });
  });

  it('uses warning and caret-warn classes inside warning diagnostics', () => {
    const lines = tokenizeRustcOutput(SAMPLE_WARNING);

    expect(lines[0].segments[0]).toEqual({ type: 'warning', text: 'warning:' });
    expect(lines[1].segments).toContainEqual({
      type: 'loc',
      text: '--> src/main.rs:2:9',
    });
    expect(
      lines[4].segments.some(
        (s) => s.type === 'caret-warn' && s.text.startsWith('^ help:')
      )
    ).toBe(true);
    expect(lines[6].segments).toContainEqual({ type: 'info', text: 'note:' });
  });

  it('highlights runtime panic lines as error', () => {
    const panicStderr = `thread 'main' panicked at src/main.rs:4:18:\nindex out of bounds: the len is 5 but the index is 10`;
    const lines = tokenizeRustcOutput(panicStderr);

    expect(lines[0].segments[0]).toEqual({
      type: 'error',
      text: "thread 'main' panicked at",
    });
  });

  it('preserves 100% lossless round-trip text for stderr output', () => {
    for (const sample of [SAMPLE_BORROW_ERROR, SAMPLE_WARNING]) {
      const lines = tokenizeRustcOutput(sample);
      const rebuilt = lines
        .map((line) => line.segments.map((s) => s.text).join(''))
        .join('\n');
      expect(rebuilt).toBe(sample);
    }
  });

  it('maps segment types to CSS classes accurately', () => {
    expect(rustcSegmentClass('error')).toBe('rustc-error');
    expect(rustcSegmentClass('warning')).toBe('rustc-warning');
    expect(rustcSegmentClass('info')).toBe('rustc-info');
    expect(rustcSegmentClass('loc')).toBe('rustc-loc');
    expect(rustcSegmentClass('gutter')).toBe('rustc-gutter');
    expect(rustcSegmentClass('caret-err')).toBe('rustc-caret-err');
    expect(rustcSegmentClass('caret-warn')).toBe('rustc-caret-warn');
    expect(rustcSegmentClass('msg')).toBe('rustc-msg');
    expect(rustcSegmentClass('plain')).toBeUndefined();
  });
});
