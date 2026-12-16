export type ThemeId = 'warm-light' | 'sepia' | 'slate-dark' | 'midnight-navy';
export type FontSizeId = 'sm' | 'md' | 'lg';

export const THEME_STORAGE_KEY = 'rust-vn-theme';
export const FONT_SIZE_STORAGE_KEY = 'rust-vn-fontsize';

export const THEMES: { id: ThemeId; label: string; swatch: string; ring: string }[] = [
  { id: 'warm-light', label: 'Sáng ấm', swatch: '#FAF8F5', ring: '#C2410C' },
  { id: 'sepia', label: 'Sách giấy (Sepia)', swatch: '#F4ECD8', ring: '#9A3412' },
  { id: 'slate-dark', label: 'Tối êm (Slate)', swatch: '#0F172A', ring: '#FB923C' },
  { id: 'midnight-navy', label: 'Midnight Navy', swatch: '#161923', ring: '#F97316' },
];

export const FONT_SIZES: { id: FontSizeId; label: string; px: number }[] = [
  { id: 'sm', label: 'A-', px: 15 },
  { id: 'md', label: 'A', px: 17 },
  { id: 'lg', label: 'A+', px: 19 },
];

export function getSavedTheme(): ThemeId {
  if (typeof window === 'undefined') return 'warm-light';
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val && THEMES.some((t) => t.id === val)) {
      return val as ThemeId;
    }
  } catch {
    // ignore
  }
  return 'warm-light';
}

export function applyTheme(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('rust-vn-theme-change', { detail: { theme } }));
}

export function getSavedFontSize(): FontSizeId {
  if (typeof window === 'undefined') return 'md';
  try {
    const val = localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    if (val && FONT_SIZES.some((f) => f.id === val)) {
      return val as FontSizeId;
    }
  } catch {
    // ignore
  }
  return 'md';
}

export function applyFontSize(size: FontSizeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-font-size', size);
  try {
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('rust-vn-fontsize-change', { detail: { size } }));
}
