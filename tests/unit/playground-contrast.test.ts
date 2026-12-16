import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const GLOBAL_CSS_PATH = resolve(process.cwd(), 'src/styles/global.css');
const globalCss = readFileSync(GLOBAL_CSS_PATH, 'utf8');

const THEMES = ['warm-light', 'sepia', 'slate-dark', 'midnight-navy'] as const;
type ThemeId = (typeof THEMES)[number];

const SYNTAX_TOKENS = [
  '--tok-kw',
  '--tok-kw-ctrl',
  '--tok-type',
  '--tok-macro',
  '--tok-fn',
  '--tok-str',
  '--tok-lifetime',
  '--tok-attr',
  '--tok-num',
  '--tok-op',
  '--tok-comment',
] as const;

const RUSTC_CLASSES = [
  '--rustc-error',
  '--rustc-warning',
  '--rustc-info',
  '--rustc-loc',
  '--rustc-gutter',
  '--rustc-caret-err',
  '--rustc-caret-warn',
  '--rustc-msg',
] as const;

type RGBA = [number, number, number, number];

function parseColor(raw: string): RGBA {
  const value = raw.trim();
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        1,
      ];
    }
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        1,
      ];
    }
  }

  const rgbaMatch = value.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/
  );
  if (rgbaMatch) {
    return [
      Number(rgbaMatch[1]),
      Number(rgbaMatch[2]),
      Number(rgbaMatch[3]),
      rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    ];
  }

  throw new Error(`Unsupported color format in global.css: "${raw}"`);
}

function compositeOver(fg: RGBA, bg: RGBA): RGBA {
  const alpha = fg[3];
  return [
    fg[0] * alpha + bg[0] * (1 - alpha),
    fg[1] * alpha + bg[1] * (1 - alpha),
    fg[2] * alpha + bg[2] * (1 - alpha),
    1,
  ];
}

function relativeLuminance([r, g, b]: RGBA): number {
  const linear = [r, g, b].map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(fg: RGBA, bg: RGBA): number {
  const resolvedFg = fg[3] < 1 ? compositeOver(fg, bg) : fg;
  const l1 = relativeLuminance(resolvedFg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function contrastOnSolid(fgRaw: string, bgRaw: string): number {
  return contrastRatio(parseColor(fgRaw), parseColor(bgRaw));
}

function contrastOnOverlay(fgRaw: string, overlayBgRaw: string, baseBgRaw: string): number {
  const resolvedBg = compositeOver(parseColor(overlayBgRaw), parseColor(baseBgRaw));
  return contrastRatio(parseColor(fgRaw), resolvedBg);
}

function parseThemeVariables(css: string): Record<ThemeId, Record<string, string>> {
  const result = {} as Record<ThemeId, Record<string, string>>;
  const blockRegex = /\[data-theme="([^"]+)"\]\s*\{([^}]+)\}/g;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(css)) !== null) {
    const themeName = match[1] as ThemeId;
    if (!(THEMES as readonly string[]).includes(themeName)) continue;

    const vars: Record<string, string> = {};
    for (const line of match[2].split('\n')) {
      const varMatch = line.match(/(--[a-z0-9-]+)\s*:\s*([^;]+);/);
      if (varMatch) {
        vars[varMatch[1]] = varMatch[2].trim();
      }
    }
    result[themeName] = vars;
  }

  return result;
}

const themeVars = parseThemeVariables(globalCss);

describe('Playground 4-Theme WCAG AA Contrast (>= 4.5:1)', () => {
  it('defines all 4 eye-comfort themes in src/styles/global.css', () => {
    for (const theme of THEMES) {
      expect(themeVars[theme], `Missing theme block [data-theme="${theme}"]`).toBeDefined();
    }
  });

  it('keeps all 11 syntax tokens, base text, and gutter >= 4.5:1 on --pg-code-bg and expanded hidden-context lines', () => {
    const fgVars = [...SYNTAX_TOKENS, '--text-primary', '--pg-gutter-text'] as const;

    for (const theme of THEMES) {
      const v = themeVars[theme];
      for (const tokenVar of fgVars) {
        const onCode = contrastOnSolid(v[tokenVar], v['--pg-code-bg']);
        const onEdit = contrastOnSolid(v[tokenVar], v['--pg-edit-bg']);
        const onHidden = contrastOnOverlay(
          v[tokenVar],
          v['--pg-hidden-line-bg'],
          v['--pg-code-bg']
        );

        expect(
          onCode,
          `[${theme}] ${tokenVar} on --pg-code-bg: ${onCode.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          onEdit,
          `[${theme}] ${tokenVar} on --pg-edit-bg: ${onEdit.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          onHidden,
          `[${theme}] ${tokenVar} on hidden-context line: ${onHidden.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('does not set opacity < 1 on .pg-line-hidden-context rules', () => {
    const hiddenRuleMatches = globalCss.match(/\.pg-line-hidden-context[^{]*\{[^}]*\}/g) ?? [];
    expect(hiddenRuleMatches.length).toBeGreaterThan(0);

    for (const rule of hiddenRuleMatches) {
      const opacityMatch = rule.match(/opacity\s*:\s*([\d.]+)/i);
      if (opacityMatch) {
        expect(
          Number(opacityMatch[1]),
          `Found opacity < 1 in hidden context rule: ${rule}`
        ).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('keeps all rustc diagnostic classes >= 4.5:1 on --pg-code-bg across all 4 themes', () => {
    for (const theme of THEMES) {
      const v = themeVars[theme];
      for (const diagVar of RUSTC_CLASSES) {
        const ratio = contrastOnSolid(v[diagVar], v['--pg-code-bg']);
        expect(
          ratio,
          `[${theme}] ${diagVar} on --pg-code-bg: ${ratio.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps Run button default and hover states >= 4.5:1 and visually distinct across all 4 themes', () => {
    for (const theme of THEMES) {
      const v = themeVars[theme];
      const defaultRatio = contrastOnSolid(v['--pg-run-text'], v['--pg-run-bg']);
      const hoverRatio = contrastOnSolid(v['--pg-run-text'], v['--pg-run-hover']);

      expect(v['--pg-run-hover']).not.toBe(v['--pg-run-bg']);
      expect(
        defaultRatio,
        `[${theme}] Run button default: ${defaultRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        hoverRatio,
        `[${theme}] Run button hover: ${hoverRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps Copy OK button, listing pill, and edit-active button >= 4.5:1 on --pg-header-bg across all 4 themes', () => {
    for (const theme of THEMES) {
      const v = themeVars[theme];

      const copyOkRatio = contrastOnOverlay(
        v['--pg-copy-ok-text'],
        v['--pg-copy-ok-bg'],
        v['--pg-header-bg']
      );
      const pillRatio = contrastOnOverlay(
        v['--pg-pill-text'],
        v['--pg-pill-bg'],
        v['--pg-header-bg']
      );
      const editActiveRatio = contrastOnOverlay(
        v['--pg-edit-active-text'],
        v['--pg-edit-active-bg'],
        v['--pg-header-bg']
      );
      const caretRatio = contrastOnSolid(v['--pg-caret'], v['--pg-edit-bg']);

      expect(
        copyOkRatio,
        `[${theme}] Copy OK on --pg-header-bg: ${copyOkRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        pillRatio,
        `[${theme}] Listing pill on --pg-header-bg: ${pillRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        editActiveRatio,
        `[${theme}] Edit active on --pg-header-bg: ${editActiveRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        caretRatio,
        `[${theme}] Editor caret on --pg-edit-bg: ${caretRatio.toFixed(2)}:1 < 4.5:1`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps all 3 Output Console status badges (success, warning, danger) >= 4.5:1 on --pg-console-bg across all 4 themes', () => {
    const badges = [
      ['success', '--success', '--success-soft'],
      ['warning', '--warning', '--warning-soft'],
      ['danger', '--danger', '--danger-soft'],
    ] as const;

    for (const theme of THEMES) {
      const v = themeVars[theme];
      for (const [label, fgVar, bgVar] of badges) {
        const badgeRatio = contrastOnOverlay(v[fgVar], v[bgVar], v['--pg-console-bg']);
        const textRatio = contrastOnSolid(v[fgVar], v['--pg-console-bg']);
        expect(
          badgeRatio,
          `[${theme}] Console ${label} badge on --pg-console-bg: ${badgeRatio.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          textRatio,
          `[${theme}] Console ${label} label on --pg-console-bg: ${textRatio.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps Playground muted labels (--pg-muted-text) >= 4.5:1 on header, code, and console backgrounds across all 4 themes', () => {
    const surfaces = ['--pg-header-bg', '--pg-code-bg', '--pg-console-bg'] as const;

    for (const theme of THEMES) {
      const v = themeVars[theme];
      expect(v['--pg-muted-text'], `[${theme}] missing --pg-muted-text`).toBeDefined();

      for (const bgVar of surfaces) {
        const ratio = contrastOnSolid(v['--pg-muted-text'], v[bgVar]);
        expect(
          ratio,
          `[${theme}] --pg-muted-text on ${bgVar}: ${ratio.toFixed(2)}:1 < 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('layers .prose-rust inside @layer components and excludes .not-prose subtrees', () => {
    expect(globalCss).toMatch(/@layer components\s*\{[\s\S]*\.prose-rust\s*\{/);
    expect(globalCss).toContain('.prose-rust pre:not(:where(.not-prose, .not-prose *))');
    expect(globalCss).toContain('.prose-rust :not(pre) > code:not(:where(.not-prose, .not-prose *))');
  });
});
