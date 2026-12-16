import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight, CheckCircle2, BookOpen, Keyboard } from 'lucide-react';
import { searchBookItems } from '@/utils/vn-search';
import { getBookPath } from '@/data/book-structure';

interface SearchModalProps {
  prevHref?: string | null;
  nextHref?: string | null;
}

const SUGGESTIONS = [
  { label: 'quyen so huu', desc: 'Ownership (Ch.4)' },
  { label: 'muon', desc: 'References & Borrowing' },
  { label: 'cargo', desc: 'Hello, Cargo!' },
  { label: 'game doan so', desc: 'Chương 2' },
  { label: 'toan tu', desc: 'Phụ lục B' },
  { label: 'async', desc: 'Chương 17 (2024)' },
];

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.closest('[contenteditable="true"]')) return true;
  return false;
}

export default function SearchModal({ prevHref = null, nextHref = null }: SearchModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => searchBookItems(query, undefined, 12), [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    const onOpenSearch = () => {
      setShowShortcuts(false);
      setIsOpen(true);
    };
    const onOpenShortcuts = () => {
      setIsOpen(false);
      setShowShortcuts(true);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K works almost anywhere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowShortcuts(false);
        setIsOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (isOpen) {
          e.preventDefault();
          setIsOpen(false);
          return;
        }
        if (showShortcuts) {
          e.preventDefault();
          setShowShortcuts(false);
          return;
        }
      }

      // Skip shortcuts when typing inside inputs/textareas/editors
      if (isEditableElement(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/' || e.key.toLowerCase() === 's') {
        if (!isOpen) {
          e.preventDefault();
          setShowShortcuts(false);
          setIsOpen(true);
        }
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setIsOpen(false);
        setShowShortcuts((prev) => !prev);
        return;
      }

      // Chapter navigation when no modal is open
      if (!isOpen && !showShortcuts) {
        if (e.key === 'ArrowLeft' && prevHref) {
          e.preventDefault();
          window.location.href = prevHref;
        } else if (e.key === 'ArrowRight' && nextHref) {
          e.preventDefault();
          window.location.href = nextHref;
        }
      }
    };

    window.addEventListener('rust-vn-open-search', onOpenSearch);
    window.addEventListener('rust-vn-open-shortcuts', onOpenShortcuts);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('rust-vn-open-search', onOpenSearch);
      window.removeEventListener('rust-vn-open-shortcuts', onOpenShortcuts);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, showShortcuts, prevHref, nextHref]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      window.location.href = getBookPath(results[selectedIndex].item.slug);
    }
  };

  return (
    <>
      {/* Search Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm tài liệu Rust Tiếng Việt"
          data-testid="search-modal"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 sm:pt-24 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
            {/* Search input header */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-[var(--accent)]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                data-testid="search-input"
                placeholder="Tìm bài học (có dấu hoặc không dấu, VD: quyen so huu, muon, cargo)..."
                className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Xóa từ khóa"
                  onClick={() => setQuery('')}
                  className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                aria-label="Đóng hộp tìm kiếm"
                onClick={() => setIsOpen(false)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Esc
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="p-2">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Gợi ý tìm kiếm nhanh (hỗ trợ tiếng Việt không dấu)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setQuery(s.label)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <span>{s.label}</span>
                        <span className="text-[var(--text-muted)]">· {s.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                  Không tìm thấy bài học nào khớp với <strong className="text-[var(--text-primary)]">"{query}"</strong>.
                  <br />
                  Thử gõ từ khóa ngắn hơn hoặc không dấu (VD: <code>ownership</code>, <code>slice</code>, <code>ham</code>).
                </div>
              ) : (
                <ul role="listbox" data-testid="search-results" className="space-y-1">
                  {results.map((res, idx) => {
                    const active = idx === selectedIndex;
                    return (
                      <li key={res.item.slug} role="option" aria-selected={active}>
                        <a
                          href={getBookPath(res.item.slug)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => setIsOpen(false)}
                          className={`group flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 transition ${
                            active
                              ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                              : 'hover:bg-[var(--bg-surface)]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-[var(--bg-surface-2)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                                {res.item.trackTitle}
                              </span>
                              <span className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                                {res.item.number ? `${res.item.number} ` : ''}
                                {res.item.title}
                              </span>
                              {res.item.isComplete && (
                                <span
                                  title="Đã biên soạn tiếng Việt hoàn chỉnh"
                                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--success)]"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Chi tiết
                                </span>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                              {res.item.summary}
                            </p>
                          </div>
                          <ArrowRight
                            className={`mt-1 h-4 w-4 shrink-0 transition ${
                              active ? 'translate-x-0.5 text-[var(--accent)]' : 'text-[var(--text-muted)]'
                            }`}
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-page)] px-1 py-0.5">↑</kbd>{' '}
                  <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-page)] px-1 py-0.5">↓</kbd> Di chuyển
                </span>
                <span>
                  <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-page)] px-1 py-0.5">Enter</kbd> Mở bài
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                Rust 2024 Edition · Tiếng Việt không dấu
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help Dialog */}
      {showShortcuts && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hướng dẫn phím tắt"
          data-testid="shortcuts-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowShortcuts(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                <Keyboard className="h-5 w-5 text-[var(--accent)]" />
                Phím tắt điều hướng
              </h2>
              <button
                type="button"
                aria-label="Đóng hộp phím tắt"
                onClick={() => setShowShortcuts(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              {[
                { keys: ['←'], desc: 'Chuyển sang bài trước' },
                { keys: ['→'], desc: 'Chuyển sang bài tiếp theo' },
                { keys: ['/', 'S'], desc: 'Mở tìm kiếm nhanh' },
                { keys: ['⌘K', 'Ctrl+K'], desc: 'Mở / đóng tìm kiếm ở mọi nơi' },
                { keys: ['?'], desc: 'Hiện / ẩn bảng phím tắt này' },
                { keys: ['Esc'], desc: 'Đóng hộp thoại đang mở' },
              ].map((row) => (
                <div key={row.desc} className="flex items-center justify-between gap-4">
                  <dt className="text-[var(--text-secondary)]">{row.desc}</dt>
                  <dd className="flex items-center gap-1.5">
                    {row.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]"
                      >
                        {k}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
