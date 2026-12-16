import { test, expect, type Page } from '@playwright/test';

const THEMES = ['warm-light', 'sepia', 'slate-dark', 'midnight-navy'] as const;
const FONT_SIZES = ['sm', 'md', 'lg'] as const;

async function selectTheme(page: Page, themeId: (typeof THEMES)[number]) {
  await page.getByTestId('theme-menu-button').click();
  await expect(page.getByTestId('theme-menu-popover')).toBeVisible();
  await page.getByTestId(`theme-option-${themeId}`).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', themeId);
}

async function selectFontSize(page: Page, sizeId: (typeof FONT_SIZES)[number], isMobile: boolean) {
  if (!isMobile) {
    await page.getByTestId(`fontsize-${sizeId}`).click();
  } else {
    await page.getByTestId('theme-menu-button').click();
    const popover = page.getByTestId('theme-menu-popover');
    await expect(popover).toBeVisible();
    await popover.getByTestId(`mobile-fontsize-${sizeId}`).click();
    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
  }
  await expect(page.locator('html')).toHaveAttribute('data-font-size', sizeId);
}

test.describe('Playground 4-Theme Syntax Highlighting, Editor Alignment & rustc Output', () => {
  test('4-theme syntax highlighting renders distinct token colors & WCAG AA contrast across all 4 themes', async ({
    page,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const listing41 = page.getByTestId('rust-code-block').first();
    await expect(listing41.getByTestId('rust-code-header')).toBeVisible();
    await expect(listing41.locator('.pg-listing-pill')).toContainText('Listing 4-1');

    // Read-mode <pre> must not be overridden by .prose-rust pre (keeps 13.5px / 22px matching line-number gutter, 0px horizontal pre padding)
    const readModeMetrics = await listing41.evaluate((figure) => {
      const pre = figure.querySelector('[data-testid="rust-code-pre"]') as HTMLElement;
      const lineNum = figure.querySelector('.pg-line-num') as HTMLElement;
      const preStyle = window.getComputedStyle(pre);
      const numStyle = window.getComputedStyle(lineNum);
      return {
        preFontSize: preStyle.fontSize,
        preLineHeight: preStyle.lineHeight,
        prePaddingLeft: preStyle.paddingLeft,
        numLineHeight: numStyle.lineHeight,
      };
    });
    expect.soft(readModeMetrics.preFontSize, 'read-mode rust-code-pre fontSize').toBe('13.5px');
    expect.soft(readModeMetrics.preLineHeight, 'read-mode rust-code-pre lineHeight matches gutter').toBe(
      readModeMetrics.numLineHeight
    );
    expect.soft(readModeMetrics.prePaddingLeft, 'read-mode rust-code-pre paddingLeft').toBe('0px');

    const themeSnapshots: Record<
      string,
      {
        codeBg: string;
        textColor: string;
        kw: string;
        type: string;
        str: string;
        macro: string;
        comment: string;
        contrasts: Record<string, number>;
      }
    > = {};

    for (const themeId of THEMES) {
      await selectTheme(page, themeId);

      const snapshot = await listing41.evaluate((figure) => {
        function parseRgb(rgb: string): [number, number, number] {
          const m = rgb.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
          if (!m) throw new Error(`Unexpected RGB color: ${rgb}`);
          return [Number(m[1]), Number(m[2]), Number(m[3])];
        }
        function relLum([r, g, b]: [number, number, number]): number {
          const [rs, gs, bs] = [r, g, b].map((c) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
        }
        function ratio(fg: string, bg: string): number {
          const l1 = relLum(parseRgb(fg));
          const l2 = relLum(parseRgb(bg));
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        }

        const codeContainer = figure.querySelector('[data-testid="rust-code-pre"]')?.parentElement;
        const pre = figure.querySelector('[data-testid="rust-code-pre"]');
        const kwEl = figure.querySelector('.tok-kw');
        const typeEl = figure.querySelector('.tok-type');
        const strEl = figure.querySelector('.tok-str');
        const macroEl = figure.querySelector('.tok-macro');
        const commentEl = figure.querySelector('.tok-comment');

        if (!codeContainer || !pre || !kwEl || !typeEl || !strEl || !macroEl || !commentEl) {
          throw new Error('Missing expected syntax token elements in Listing 4-1');
        }

        const codeBg = window.getComputedStyle(codeContainer).backgroundColor;
        const textColor = window.getComputedStyle(pre).color;
        const kw = window.getComputedStyle(kwEl).color;
        const type = window.getComputedStyle(typeEl).color;
        const str = window.getComputedStyle(strEl).color;
        const macro = window.getComputedStyle(macroEl).color;
        const comment = window.getComputedStyle(commentEl).color;

        return {
          codeBg,
          textColor,
          kw,
          type,
          str,
          macro,
          comment,
          contrasts: {
            kw: ratio(kw, codeBg),
            type: ratio(type, codeBg),
            str: ratio(str, codeBg),
            macro: ratio(macro, codeBg),
            comment: ratio(comment, codeBg),
          },
        };
      });

      // Within each theme, tokens must be distinct from default text and from each other
      expect(snapshot.kw).not.toBe(snapshot.textColor);
      expect(snapshot.str).not.toBe(snapshot.textColor);
      expect(snapshot.macro).not.toBe(snapshot.textColor);
      expect(snapshot.type).not.toBe(snapshot.textColor);
      expect(snapshot.comment).not.toBe(snapshot.textColor);

      const uniqueTokenColors = new Set([
        snapshot.kw,
        snapshot.type,
        snapshot.str,
        snapshot.macro,
        snapshot.comment,
      ]);
      expect(uniqueTokenColors.size).toBe(5);

      // WCAG AA >= 4.5:1 for all syntax tokens against actual computed code background
      for (const [tokName, cr] of Object.entries(snapshot.contrasts)) {
        expect(
          cr,
          `Theme "${themeId}" token ".tok-${tokName}" contrast ${cr.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }

      themeSnapshots[themeId] = snapshot;
    }

    // Across all 4 themes, background and syntax palettes must genuinely change
    const distinctCodeBgs = new Set(THEMES.map((t) => themeSnapshots[t].codeBg));
    const distinctKwColors = new Set(THEMES.map((t) => themeSnapshots[t].kw));
    const distinctStrColors = new Set(THEMES.map((t) => themeSnapshots[t].str));
    const distinctMacroColors = new Set(THEMES.map((t) => themeSnapshots[t].macro));

    expect(distinctCodeBgs.size).toBe(4);
    expect(distinctKwColors.size).toBe(4);
    expect(distinctStrColors.size).toBe(4);
    expect(distinctMacroColors.size).toBe(4);
  });

  test('Live syntax-highlighted editor updates tokens live, maintains 1:1 alignment across sm/md/lg, and runs edited code', async ({
    page,
    isMobile,
  }) => {
    const capturedPayloads: Array<Record<string, unknown>> = [];
    await page.route('https://play.rust-lang.org/execute', async (route) => {
      const payload = route.request().postDataJSON() as Record<string, unknown>;
      capturedPayloads.push(payload);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          stdout: 'LIVE_EDITOR_OK: 42\n',
          stderr: '',
        }),
      });
    });

    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const listing41 = page.getByTestId('rust-code-block').first();
    await listing41.getByTestId('toggle-edit-code').click();

    const editorContainer = listing41.getByTestId('rust-editor-container');
    const highlightPre = listing41.getByTestId('rust-editor-highlight');
    const textarea = listing41.getByTestId('rust-code-editor');

    await expect(editorContainer).toBeVisible();
    await expect(highlightPre).toBeVisible();
    await expect(textarea).toBeVisible();

    const editedSource = [
      'fn main() {',
      '    let count: usize = 42; // live comment',
      '    if count > 0 {',
      '        println!("LIVE_EDITOR_OK: {count}");',
      '    }',
      '}',
    ].join('\n');

    await textarea.fill(editedSource);

    // Live overlay must tokenize newly typed code immediately
    await expect(highlightPre.locator('.tok-kw').first()).toContainText('fn');
    await expect(highlightPre.locator('.tok-kw-ctrl').first()).toContainText('if');
    await expect(highlightPre.locator('.tok-type').first()).toContainText('usize');
    await expect(highlightPre.locator('.tok-num').first()).toContainText('42');
    await expect(highlightPre.locator('.tok-macro').first()).toContainText('println!');
    await expect(highlightPre.locator('.tok-str').first()).toContainText('LIVE_EDITOR_OK');
    await expect(highlightPre.locator('.tok-comment').first()).toContainText('// live comment');

    // Verify 1:1 typography, box model, and bounding box alignment across sm, md, lg font sizes
    for (const sizeId of FONT_SIZES) {
      await selectFontSize(page, sizeId, isMobile);

      const metrics = await editorContainer.evaluate((container) => {
        const pre = container.querySelector('[data-testid="rust-editor-highlight"]') as HTMLElement;
        const ta = container.querySelector('[data-testid="rust-code-editor"]') as HTMLElement;
        const preStyle = window.getComputedStyle(pre);
        const taStyle = window.getComputedStyle(ta);
        const preRect = pre.getBoundingClientRect();
        const taRect = ta.getBoundingClientRect();

        return {
          pre: {
            fontFamily: preStyle.fontFamily,
            fontSize: preStyle.fontSize,
            lineHeight: preStyle.lineHeight,
            letterSpacing: preStyle.letterSpacing,
            tabSize: preStyle.tabSize,
            paddingTop: preStyle.paddingTop,
            paddingRight: preStyle.paddingRight,
            paddingBottom: preStyle.paddingBottom,
            paddingLeft: preStyle.paddingLeft,
            marginTop: preStyle.marginTop,
            marginBottom: preStyle.marginBottom,
            borderTopWidth: preStyle.borderTopWidth,
            borderLeftWidth: preStyle.borderLeftWidth,
            whiteSpace: preStyle.whiteSpace,
            boxSizing: preStyle.boxSizing,
            backgroundColor: preStyle.backgroundColor,
            x: preRect.x,
            y: preRect.y,
            width: preRect.width,
            height: preRect.height,
          },
          ta: {
            fontFamily: taStyle.fontFamily,
            fontSize: taStyle.fontSize,
            lineHeight: taStyle.lineHeight,
            letterSpacing: taStyle.letterSpacing,
            tabSize: taStyle.tabSize,
            paddingTop: taStyle.paddingTop,
            paddingRight: taStyle.paddingRight,
            paddingBottom: taStyle.paddingBottom,
            paddingLeft: taStyle.paddingLeft,
            marginTop: taStyle.marginTop,
            marginBottom: taStyle.marginBottom,
            borderTopWidth: taStyle.borderTopWidth,
            borderLeftWidth: taStyle.borderLeftWidth,
            whiteSpace: taStyle.whiteSpace,
            boxSizing: taStyle.boxSizing,
            x: taRect.x,
            y: taRect.y,
            width: taRect.width,
            height: taRect.height,
          },
        };
      });

      expect.soft(metrics.pre.fontFamily, `[${sizeId}] fontFamily mismatch`).toBe(metrics.ta.fontFamily);
      expect.soft(metrics.pre.fontSize, `[${sizeId}] fontSize mismatch`).toBe(metrics.ta.fontSize);
      expect.soft(metrics.pre.lineHeight, `[${sizeId}] lineHeight mismatch`).toBe(metrics.ta.lineHeight);
      expect.soft(metrics.pre.letterSpacing, `[${sizeId}] letterSpacing mismatch`).toBe(
        metrics.ta.letterSpacing
      );
      expect.soft(metrics.pre.tabSize, `[${sizeId}] tabSize mismatch`).toBe(metrics.ta.tabSize);
      expect.soft(metrics.pre.paddingTop, `[${sizeId}] paddingTop mismatch`).toBe(metrics.ta.paddingTop);
      expect.soft(metrics.pre.paddingRight, `[${sizeId}] paddingRight mismatch`).toBe(
        metrics.ta.paddingRight
      );
      expect.soft(metrics.pre.paddingBottom, `[${sizeId}] paddingBottom mismatch`).toBe(
        metrics.ta.paddingBottom
      );
      expect.soft(metrics.pre.paddingLeft, `[${sizeId}] paddingLeft mismatch`).toBe(
        metrics.ta.paddingLeft
      );
      expect.soft(metrics.pre.marginTop, `[${sizeId}] marginTop mismatch`).toBe(metrics.ta.marginTop);
      expect.soft(metrics.pre.marginBottom, `[${sizeId}] marginBottom mismatch`).toBe(
        metrics.ta.marginBottom
      );
      expect.soft(metrics.pre.borderTopWidth, `[${sizeId}] borderTopWidth mismatch`).toBe(
        metrics.ta.borderTopWidth
      );
      expect.soft(metrics.pre.borderLeftWidth, `[${sizeId}] borderLeftWidth mismatch`).toBe(
        metrics.ta.borderLeftWidth
      );
      expect.soft(metrics.pre.whiteSpace, `[${sizeId}] whiteSpace mismatch`).toBe(metrics.ta.whiteSpace);
      expect.soft(metrics.pre.boxSizing, `[${sizeId}] boxSizing mismatch`).toBe(metrics.ta.boxSizing);
      expect.soft(Math.abs(metrics.pre.x - metrics.ta.x), `[${sizeId}] rect.x offset (pre=${metrics.pre.x}, ta=${metrics.ta.x})`).toBeLessThanOrEqual(
        1
      );
      expect.soft(Math.abs(metrics.pre.y - metrics.ta.y), `[${sizeId}] rect.y offset (pre=${metrics.pre.y}, ta=${metrics.ta.y})`).toBeLessThanOrEqual(
        1
      );
    }

    // Run edited code and verify output
    await listing41.getByTestId('run-rust-code').click();
    await expect(listing41.getByTestId('rust-output-status')).toContainText(
      'Biên dịch & chạy thành công (Edition 2024)'
    );
    await expect(listing41.getByTestId('rust-output-stdout')).toContainText('LIVE_EDITOR_OK: 42');
    expect(capturedPayloads).toHaveLength(1);
    expect(capturedPayloads[0].code).toBe(editedSource);
  });

  test('rustc diagnostic output highlights error, warning, location, gutter, carets, and help spans with distinct colors', async ({
    page,
  }) => {
    const realisticStderr = [
      '   Compiling playground v0.0.1 (/playground)',
      'warning: unused variable: `s2`',
      ' --> src/main.rs:3:9',
      '  |',
      '3 |     let s2 = s1;',
      '  |         ^^ help: if this is intentional, prefix it with an underscore: `_s2`',
      '  |',
      '  = note: `#[warn(unused_variables)]` on by default',
      '',
      'error[E0382]: borrow of moved value: `s1`',
      ' --> src/main.rs:4:20',
      '  |',
      '2 |     let s1 = String::from("hello");',
      '  |         -- move occurs because `s1` has type `String`, which does not implement the `Copy` trait',
      '3 |     let s2 = s1;',
      '  |              -- value moved here',
      '4 |     println!("{s1}, world!");',
      '  |                    ^^^^ value borrowed here after move',
      '  |',
      'help: consider cloning the value if the performance cost is acceptable',
      '  |',
      '3 |     let s2 = s1.clone();',
      '  |                ++++++++',
      '',
      'error: could not compile `playground` (bin "playground") due to 1 previous error; 1 warning emitted',
    ].join('\n');

    await page.route('https://play.rust-lang.org/execute', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          stdout: '',
          stderr: realisticStderr,
        }),
      });
    });

    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const listing42 = page.getByTestId('rust-code-block').nth(1);
    await listing42.getByTestId('run-rust-code').click();

    const statusBadge = listing42.getByTestId('rust-output-status');
    const stderrPre = listing42.getByTestId('rust-output-stderr');

    await expect(statusBadge).toBeVisible();
    await expect(statusBadge).toContainText('Lỗi biên dịch / Panic (rustc)');
    await expect(stderrPre).toBeVisible();

    // Verify all rustc diagnostic span classes render with expected text
    await expect(stderrPre.locator('.rustc-error').first()).toContainText('error[E0382]:');
    await expect(stderrPre.locator('.rustc-warning').first()).toContainText('warning:');
    await expect(stderrPre.locator('.rustc-loc').first()).toContainText('--> src/main.rs:3:9');
    await expect(stderrPre.locator('.rustc-info').filter({ hasText: 'help:' }).first()).toBeVisible();
    await expect(stderrPre.locator('.rustc-gutter').first()).toBeVisible();
    await expect(stderrPre.locator('.rustc-caret-err').first()).toContainText('move occurs');
    await expect(stderrPre.locator('.rustc-caret-warn').first()).toContainText('^^');

    // Verify computed colors of error, warning, info, loc are distinct
    const diagColors = await stderrPre.evaluate((pre) => {
      const getColor = (sel: string) => {
        const el = pre.querySelector(sel);
        if (!el) throw new Error(`Missing diagnostic selector ${sel}`);
        return window.getComputedStyle(el).color;
      };
      const preStyle = window.getComputedStyle(pre);
      return {
        error: getColor('.rustc-error'),
        warning: getColor('.rustc-warning'),
        info: getColor('.rustc-info'),
        loc: getColor('.rustc-loc'),
        gutter: getColor('.rustc-gutter'),
        borderLeftWidth: preStyle.borderLeftWidth,
      };
    });

    const distinctDiagColors = new Set([
      diagColors.error,
      diagColors.warning,
      diagColors.info,
      diagColors.loc,
    ]);
    expect(distinctDiagColors.size).toBe(4);
    expect(diagColors.borderLeftWidth).toBe('3px');
  });

  test('Zero horizontal overflow in read/edit/diagnostic modes & copy excludes line numbers', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      (window as unknown as { __copiedTexts: string[] }).__copiedTexts = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as unknown as { __copiedTexts: string[] }).__copiedTexts.push(text);
          },
        },
      });
    });

    await page.route('https://play.rust-lang.org/execute', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          stdout: '',
          stderr: [
            'error[E0382]: borrow of moved value: `very_long_variable_name_for_mobile_overflow_testing`',
            ' --> src/main.rs:4:20',
            '  |',
            '4 |     println!("{very_long_variable_name_for_mobile_overflow_testing}");',
            '  |                ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ value borrowed here after move',
          ].join('\n'),
        }),
      });
    });

    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const assertNoOverflow = async (label: string) => {
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        scrollWidth,
        `Horizontal overflow in ${label}: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`
      ).toBeLessThanOrEqual(innerWidth);
    };

    const listing41 = page.getByTestId('rust-code-block').first();

    // 1. Read mode (collapsed)
    await assertNoOverflow('read mode (collapsed)');

    // Verify line numbers are non-selectable (user-select: none)
    const lineNumUserSelect = await listing41
      .locator('.pg-line-num')
      .first()
      .evaluate((el) => window.getComputedStyle(el).userSelect);
    expect(lineNumUserSelect).toBe('none');

    // Verify Copy button copies clean Rust code without line numbers (visible code when collapsed)
    await listing41.getByTestId('copy-code').click();
    const copiedCollapsed = await page.evaluate(
      () => (window as unknown as { __copiedTexts: string[] }).__copiedTexts[0]
    );
    expect(copiedCollapsed).toContain('let mut s = String::from("xin chào");');
    expect(copiedCollapsed).not.toMatch(/^\s*1\s+let mut s/m);
    expect(copiedCollapsed).not.toContain('fn main()');

    // 2. Read mode (hidden context lines expanded)
    await listing41.getByTestId('toggle-hidden-lines').click();
    await expect(listing41.locator('.pg-line-hidden-context')).toHaveCount(2);
    await assertNoOverflow('read mode (expanded hidden lines)');

    // Verify Copy when expanded includes full code still without line numbers
    await listing41.getByTestId('copy-code').click();
    const copiedExpanded = await page.evaluate(
      () => (window as unknown as { __copiedTexts: string[] }).__copiedTexts[1]
    );
    expect(copiedExpanded).toContain('fn main() {');
    expect(copiedExpanded).not.toMatch(/^\s*1\s+fn main/m);

    // 3. Edit mode with a very long line
    await listing41.getByTestId('toggle-edit-code').click();
    await listing41
      .getByTestId('rust-code-editor')
      .fill(
        'fn main() {\n    let very_long_variable_name_for_mobile_overflow_testing = String::from("Rust 2024 Edition Playground");\n    println!("{very_long_variable_name_for_mobile_overflow_testing}");\n}'
      );
    await assertNoOverflow('edit mode with long line');

    // 4. Diagnostic stderr output open
    await listing41.getByTestId('run-rust-code').click();
    await expect(listing41.getByTestId('rust-output-stderr')).toBeVisible();
    await assertNoOverflow('edit mode + rustc stderr output open');
  });

  test('Prose isolation preserves filename pill vs inline code and all Playground UI controls meet WCAG AA across 4 themes', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => {} },
      });
    });

    let mockMode: 'success' | 'danger' | 'network' = 'success';
    await page.route('https://play.rust-lang.org/execute', async (route) => {
      if (mockMode === 'network') {
        await route.abort('failed');
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(
          mockMode === 'success'
            ? { success: true, stdout: 'Hello, world!\n', stderr: 'warning: unused\n' }
            : { success: false, stdout: '', stderr: 'error[E0382]: borrow of moved value\n' }
        ),
      });
    });

    // Verify filename <code> pill isolation vs regular .prose-rust inline <code> on Ch.1.2
    await page.goto('/book/ch01-02-hello-world');
    await page.waitForLoadState('networkidle');

    const isolation = await page.evaluate(() => {
      const resolveVar = (name: string, prop: 'color' | 'backgroundColor') => {
        const probe = document.createElement('span');
        probe.style[prop] = `var(${name})`;
        document.body.appendChild(probe);
        const value = window.getComputedStyle(probe)[prop];
        probe.remove();
        return value;
      };
      const filenameCode = document.querySelector(
        '[data-testid="rust-code-block"] [data-testid="rust-code-header"] code'
      ) as HTMLElement;
      const proseCode = document.querySelector('.prose-rust > p > code') as HTMLElement;
      const fStyle = window.getComputedStyle(filenameCode);
      const pStyle = window.getComputedStyle(proseCode);
      return {
        expectedTextSecondary: resolveVar('--text-secondary', 'color'),
        expectedPgCodeBg: resolveVar('--pg-code-bg', 'backgroundColor'),
        expectedAccent: resolveVar('--accent', 'color'),
        expectedBgSurface: resolveVar('--bg-surface', 'backgroundColor'),
        filenameColor: fStyle.color,
        filenameBg: fStyle.backgroundColor,
        proseColor: pStyle.color,
        proseBg: pStyle.backgroundColor,
      };
    });

    expect(isolation.filenameColor).toBe(isolation.expectedTextSecondary);
    expect(isolation.filenameBg).toBe(isolation.expectedPgCodeBg);
    expect(isolation.proseColor).toBe(isolation.expectedAccent);
    expect(isolation.proseBg).toBe(isolation.expectedBgSurface);

    // Verify BUG-2 stdout/stderr border & bg and BUG-3 WCAG AA contrast on Ch.4.1 across all 4 themes
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const listing41 = page.getByTestId('rust-code-block').first();
    await listing41.getByTestId('toggle-hidden-lines').click();
    await expect(listing41.locator('.pg-line-hidden-context')).toHaveCount(2);

    for (const themeId of THEMES) {
      await selectTheme(page, themeId);

      // Trigger success output & copy state
      mockMode = 'success';
      await listing41.getByTestId('run-rust-code').click();
      await expect(listing41.getByTestId('rust-output-stdout')).toBeVisible();
      await listing41.getByTestId('copy-code').click();
      await expect(listing41.getByTestId('copy-code')).toHaveClass(/pg-copy-ok-text/);
      // Wait for Tailwind 150ms color transition to settle before reading computed RGB
      await page.waitForTimeout(200);

      const metrics = await listing41.evaluate((fig) => {
        type RGBA = [number, number, number, number];
        const parseRgba = (raw: string): RGBA => {
          const m = raw.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
          if (!m) throw new Error(`Cannot parse color: ${raw}`);
          return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
        };
        const composite = (fg: RGBA, bg: RGBA): RGBA => [
          fg[0] * fg[3] + bg[0] * (1 - fg[3]),
          fg[1] * fg[3] + bg[1] * (1 - fg[3]),
          fg[2] * fg[3] + bg[2] * (1 - fg[3]),
          1,
        ];
        const lum = ([r, g, b]: RGBA) => {
          const [rs, gs, bs] = [r, g, b].map((c) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
        };
        const effectiveBg = (el: Element): RGBA => {
          const layers: RGBA[] = [];
          let cur: Element | null = el;
          while (cur) {
            const bg = parseRgba(window.getComputedStyle(cur).backgroundColor);
            if (bg[3] > 0) layers.push(bg);
            if (bg[3] >= 1) break;
            cur = cur.parentElement;
          }
          let acc: RGBA = [255, 255, 255, 1];
          for (let i = layers.length - 1; i >= 0; i--) acc = composite(layers[i], acc);
          return acc;
        };
        const contrast = (el: Element) => {
          const cs = window.getComputedStyle(el);
          const bg = effectiveBg(el);
          const fg = parseRgba(cs.color);
          let op = 1;
          let cur: Element | null = el;
          while (cur) {
            op *= Number(window.getComputedStyle(cur).opacity);
            cur = cur.parentElement;
          }
          const resolvedFg = composite([fg[0], fg[1], fg[2], fg[3] * op], bg);
          const l1 = lum(resolvedFg);
          const l2 = lum(bg);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };

        const hiddenLine = fig.querySelector('.pg-line-hidden-context')!;
        const hiddenNum = hiddenLine.querySelector('.pg-line-num')!;
        const hiddenKw = hiddenLine.querySelector('.tok-kw')!;
        const copyBtn = fig.querySelector('[data-testid="copy-code"]')!;
        const statusBadge = fig.querySelector('[data-testid="rust-output-status"]')!;
        const openLink = fig.querySelector('[data-testid="rust-code-output"] a')!;
        const stdoutPre = fig.querySelector('[data-testid="rust-output-stdout"]')!;
        const stderrPre = fig.querySelector('[data-testid="rust-output-stderr"]')!;

        return {
          hiddenOpacity: Number(window.getComputedStyle(hiddenLine).opacity),
          hiddenNumRatio: contrast(hiddenNum),
          hiddenKwRatio: contrast(hiddenKw),
          copyOkRatio: contrast(copyBtn),
          successBadgeRatio: contrast(statusBadge),
          mutedConsoleRatio: contrast(openLink),
          stdoutBorderLeft: window.getComputedStyle(stdoutPre).borderLeftWidth,
          stderrBorderLeft: window.getComputedStyle(stderrPre).borderLeftWidth,
        };
      });

      expect(metrics.hiddenOpacity, `[${themeId}] hidden context opacity`).toBe(1);
      expect(metrics.hiddenNumRatio, `[${themeId}] hidden gutter contrast`).toBeGreaterThanOrEqual(4.5);
      expect(metrics.hiddenKwRatio, `[${themeId}] hidden keyword contrast`).toBeGreaterThanOrEqual(4.5);
      expect(metrics.copyOkRatio, `[${themeId}] Copy OK contrast`).toBeGreaterThanOrEqual(4.5);
      expect(metrics.successBadgeRatio, `[${themeId}] console success badge contrast`).toBeGreaterThanOrEqual(4.5);
      expect(metrics.mutedConsoleRatio, `[${themeId}] console muted link contrast`).toBeGreaterThanOrEqual(4.5);
      expect(metrics.stdoutBorderLeft, `[${themeId}] stdout borderLeftWidth`).toBe('3px');
      expect(metrics.stderrBorderLeft, `[${themeId}] stderr borderLeftWidth`).toBe('3px');
    }
  });
});
