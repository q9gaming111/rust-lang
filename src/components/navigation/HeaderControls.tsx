import { useEffect, useState } from 'react';
import {
  Search,
  Printer,
  Menu,
  Palette,
  Keyboard,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  THEMES,
  FONT_SIZES,
  applyTheme,
  applyFontSize,
  getSavedTheme,
  getSavedFontSize,
  type ThemeId,
  type FontSizeId,
} from '@/utils/preferences';
import { getCompletedSlugs, subscribeProgress } from '@/utils/progress-store';
import { ALL_BOOK_PAGES } from '@/data/book-structure';

interface HeaderControlsProps {
  showMobileMenuButton?: boolean;
}

export default function HeaderControls({ showMobileMenuButton = true }: HeaderControlsProps) {
  const [theme, setTheme] = useState<ThemeId>('warm-light');
  const [fontSize, setFontSize] = useState<FontSizeId>('md');
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const totalPages = ALL_BOOK_PAGES.length;
  const percent = totalPages > 0 ? Math.round((completedCount / totalPages) * 100) : 0;

  useEffect(() => {
    setTheme(getSavedTheme());
    setFontSize(getSavedFontSize());
    setCompletedCount(getCompletedSlugs().length);

    const unsub = subscribeProgress((snap) => {
      setCompletedCount(snap.completedSlugs.length);
    });

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: ThemeId }>).detail;
      if (detail?.theme) setTheme(detail.theme);
    };

    const onFontChange = (e: Event) => {
      const detail = (e as CustomEvent<{ size: FontSizeId }>).detail;
      if (detail?.size) setFontSize(detail.size);
    };

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-theme-dropdown]')) {
        setThemeMenuOpen(false);
      }
    };

    window.addEventListener('rust-vn-theme-change', onThemeChange);
    window.addEventListener('rust-vn-fontsize-change', onFontChange);
    document.addEventListener('click', onDocClick);

    return () => {
      unsub();
      window.removeEventListener('rust-vn-theme-change', onThemeChange);
      window.removeEventListener('rust-vn-fontsize-change', onFontChange);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [themeMenuOpen]);

  const handleSelectTheme = (next: ThemeId) => {
    setTheme(next);
    applyTheme(next);
    setThemeMenuOpen(false);
  };

  const handleSelectFontSize = (next: FontSizeId) => {
    setFontSize(next);
    applyFontSize(next);
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('rust-vn-open-search'));
  };

  const openShortcuts = () => {
    window.dispatchEvent(new CustomEvent('rust-vn-open-shortcuts'));
  };

  const toggleMobileSidebar = () => {
    window.dispatchEvent(new CustomEvent('rust-vn-toggle-sidebar'));
  };

  const currentThemeObj = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {/* Search button */}
      <button
        type="button"
        onClick={openSearch}
        data-testid="search-trigger"
        aria-label="Mở tìm kiếm nhanh (phím / hoặc Ctrl+K)"
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" />
        <span className="hidden md:inline">Tìm kiếm...</span>
        <kbd className="hidden lg:inline-flex items-center rounded border border-[var(--border-strong)] bg-[var(--bg-page)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
          /
        </kbd>
      </button>

      {/* Font Size Switcher (A- / A / A+) */}
      <div
        role="group"
        aria-label="Cỡ chữ đọc bài"
        className="hidden sm:inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
      >
        {FONT_SIZES.map((item) => {
          const active = fontSize === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`fontsize-${item.id}`}
              aria-label={`Cỡ chữ ${item.px}px`}
              aria-pressed={active}
              onClick={() => handleSelectFontSize(item.id)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 4 Eye-Comfort Theme Switcher */}
      <div className="relative" data-theme-dropdown>
        <button
          type="button"
          data-testid="theme-menu-button"
          aria-haspopup="menu"
          aria-expanded={themeMenuOpen}
          aria-label={`Đổi giao diện màu (hiện tại: ${currentThemeObj.label})`}
          onClick={() => setThemeMenuOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <span
            className="h-3.5 w-3.5 rounded-full border border-[var(--border-strong)]"
            style={{ backgroundColor: currentThemeObj.swatch, boxShadow: `inset 0 0 0 2px ${currentThemeObj.ring}` }}
          />
          <Palette className="h-4 w-4 sm:hidden" />
          <span className="hidden xl:inline text-xs">{currentThemeObj.label}</span>
        </button>

        {themeMenuOpen && (
          <div
            role="menu"
            data-testid="theme-menu-popover"
            className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 shadow-lg z-50"
          >
            <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Bảng màu dịu mắt</span>
              <button
                type="button"
                aria-label="Đóng menu màu"
                onClick={() => setThemeMenuOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-1 space-y-1">
              {THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    data-testid={`theme-option-${item.id}`}
                    onClick={() => handleSelectTheme(item.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-4 w-4 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: item.swatch, boxShadow: `inset 0 0 0 2px ${item.ring}` }}
                      />
                      <span>{item.label}</span>
                    </span>
                    {active && <span className="text-xs font-bold">✓</span>}
                  </button>
                );
              })}
            </div>
            {/* Mobile font size controls inside dropdown */}
            <div className="mt-2 border-t border-[var(--border-subtle)] pt-2 sm:hidden">
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Cỡ chữ đọc bài
              </div>
              <div
                role="group"
                aria-label="Cỡ chữ đọc bài"
                className="grid grid-cols-3 gap-1"
              >
                {FONT_SIZES.map((item) => {
                  const active = fontSize === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`mobile-fontsize-${item.id}`}
                      aria-pressed={active}
                      onClick={() => handleSelectFontSize(item.id)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {item.label} ({item.px}px)
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress badge */}
      <a
        href="/"
        data-testid="header-progress-badge"
        title={`Đã hoàn thành ${completedCount}/${totalPages} bài học`}
        className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
        <span>{percent}%</span>
      </a>

      {/* Keyboard shortcuts button */}
      <button
        type="button"
        onClick={openShortcuts}
        data-testid="shortcuts-trigger"
        title="Phím tắt (?)"
        aria-label="Xem hướng dẫn phím tắt"
        className="hidden md:inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <Keyboard className="h-4 w-4" />
      </button>

      {/* Print link */}
      <a
        href="/print"
        title="Bản in tài liệu (/print)"
        aria-label="Mở trang in tài liệu"
        className="hidden sm:inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        <Printer className="h-4 w-4" />
      </a>

      {/* Mobile menu toggle */}
      {showMobileMenuButton && (
        <button
          type="button"
          onClick={toggleMobileSidebar}
          data-testid="mobile-toc-toggle"
          aria-label="Mở mục lục sách"
          className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
