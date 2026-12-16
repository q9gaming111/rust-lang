import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Check,
  Filter,
  X,
  BookOpen,
} from 'lucide-react';
import {
  TRACKS,
  ALL_BOOK_PAGES,
  getBookPath,
  getChapterForPage,
} from '@/data/book-structure';
import { matchesVietnameseFilter } from '@/utils/vn-search';
import { getCompletedSlugs, subscribeProgress } from '@/utils/progress-store';

interface SidebarTOCProps {
  currentSlug: string;
}

export default function SidebarTOC({ currentSlug }: SidebarTOCProps) {
  const activeChapter = getChapterForPage(currentSlug);
  const activeChapterSlug = activeChapter?.slug;
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (activeChapterSlug) {
      initial[activeChapterSlug] = true;
    }
    return initial;
  });

  useEffect(() => {
    if (!activeChapterSlug) return;
    setExpandedChapters((prev) =>
      prev[activeChapterSlug] ? prev : { ...prev, [activeChapterSlug]: true }
    );
  }, [activeChapterSlug]);

  const [filterText, setFilterText] = useState('');
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalPages = ALL_BOOK_PAGES.length;
  const completedSet = useMemo(() => new Set(completedSlugs), [completedSlugs]);
  const completedCount = completedSlugs.length;
  const progressPercent = totalPages > 0 ? Math.round((completedCount / totalPages) * 100) : 0;

  useEffect(() => {
    setCompletedSlugs(getCompletedSlugs());
    const unsub = subscribeProgress((snap) => {
      setCompletedSlugs(snap.completedSlugs);
    });

    const onToggle = () => setMobileOpen((prev) => !prev);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    window.addEventListener('rust-vn-toggle-sidebar', onToggle);
    window.addEventListener('keydown', onEsc);
    return () => {
      unsub();
      window.removeEventListener('rust-vn-toggle-sidebar', onToggle);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const toggleChapter = (chapterSlug: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterSlug]: !prev[chapterSlug],
    }));
  };

  const filteredTracks = useMemo(() => {
    const q = filterText.trim();
    if (!q) return TRACKS;

    return TRACKS.map((track) => {
      const chapters = track.chapters
        .map((chapter) => {
          const chapterMatches = matchesVietnameseFilter(
            `${chapter.number} ${chapter.title} ${chapter.originalTitle} ${chapter.keywords.join(' ')}`,
            q
          );
          const matchingSections = chapter.sections.filter((sec) =>
            matchesVietnameseFilter(
              `${sec.number} ${sec.title} ${sec.originalTitle} ${sec.keywords.join(' ')}`,
              q
            )
          );
          if (chapterMatches || matchingSections.length > 0) {
            return {
              ...chapter,
              sections: chapterMatches ? chapter.sections : matchingSections,
            };
          }
          return null;
        })
        .filter((c): c is NonNullable<typeof c> => c !== null);

      if (chapters.length === 0) return null;
      return { ...track, chapters };
    }).filter((t): t is NonNullable<typeof t> => t !== null);
  }, [filterText]);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Progress Card */}
      <div
        data-testid="sidebar-progress"
        className="border-b border-[var(--border-subtle)] px-4 py-3.5"
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--text-secondary)]">Tiến độ học tập</span>
          <span className="text-[var(--accent)]">
            {completedCount} / {totalPages} bài ({progressPercent}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Quick chapter filter */}
        <div className="relative mt-3">
          <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            data-testid="sidebar-filter-input"
            aria-label="Lọc nhanh chương và bài học"
            placeholder="Lọc chương / bài (VD: ownership)..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] py-1.5 pl-8 pr-7 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {filterText && (
            <button
              type="button"
              aria-label="Xóa lọc mục lục"
              onClick={() => setFilterText('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tree */}
      <nav
        aria-label="Mục lục sách Rust Tiếng Việt"
        data-testid="sidebar-toc-nav"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-5"
      >
        <a
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
        >
          <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Trang chủ Lộ trình 5 Chặng</span>
        </a>

        {filteredTracks.length === 0 ? (
          <p className="px-2.5 py-4 text-xs text-[var(--text-muted)]">
            Không có mục lục nào khớp với "{filterText}".
          </p>
        ) : (
          filteredTracks.map((track) => (
            <div key={track.id} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {track.badge}
                {track.isMainTrack ? ` · ${track.shortTitle}` : ''}
              </div>

              <ul className="space-y-0.5">
                {track.chapters.map((chapter) => {
                  const hasSections = chapter.sections.length > 0;
                  const isChapterActive = currentSlug === chapter.slug;
                  const isExpanded =
                    Boolean(filterText.trim()) ||
                    Boolean(expandedChapters[chapter.slug]);
                  const chapterCompleted = completedSet.has(chapter.slug);

                  return (
                    <li key={chapter.slug}>
                      <div
                        className={`group flex items-center gap-1 rounded-lg pr-1.5 transition ${
                          isChapterActive
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
                        }`}
                      >
                        {hasSections ? (
                          <button
                            type="button"
                            onClick={() => toggleChapter(chapter.slug)}
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? 'Thu gọn' : 'Mở rộng'} ${chapter.title}`}
                            className="flex h-7 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            )}
                          </button>
                        ) : (
                          <span className="w-2 shrink-0" />
                        )}

                        <a
                          href={getBookPath(chapter.slug)}
                          aria-current={isChapterActive ? 'page' : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-w-0 flex-1 items-center justify-between gap-2 py-1.5 pr-1 text-[13px] leading-snug ${
                            isChapterActive ? 'font-bold text-[var(--accent)]' : 'font-semibold'
                          }`}
                        >
                          <span className="truncate">
                            {chapter.number ? `${chapter.number} ` : ''}
                            {chapter.title}
                          </span>
                          {chapterCompleted && (
                            <span
                              title="Đã hoàn thành"
                              data-testid={`toc-completed-${chapter.slug}`}
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success)]"
                            >
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          )}
                        </a>
                      </div>

                      {hasSections && isExpanded && (
                        <ul className="mt-0.5 ml-3.5 border-l border-[var(--border-subtle)] pl-2.5 space-y-0.5">
                          {chapter.sections.map((section) => {
                            const isSecActive = currentSlug === section.slug;
                            const secCompleted = completedSet.has(section.slug);
                            return (
                              <li key={section.slug}>
                                <a
                                  href={getBookPath(section.slug)}
                                  aria-current={isSecActive ? 'page' : undefined}
                                  onClick={() => setMobileOpen(false)}
                                  className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-snug transition ${
                                    isSecActive
                                      ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                                  }`}
                                >
                                  <span className="min-w-0 truncate">
                                    <span className="mr-1 font-mono text-[11px] text-[var(--text-muted)]">
                                      {section.number}
                                    </span>
                                    {section.title}
                                  </span>
                                  {secCompleted && (
                                    <span
                                      title="Đã hoàn thành"
                                      data-testid={`toc-completed-${section.slug}`}
                                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success)]"
                                    >
                                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                                    </span>
                                  )}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:block lg:w-[280px] lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/55">
        <div className="sticky top-15 h-[calc(100vh-3.75rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục sách"
          data-testid="mobile-toc-drawer"
          className="no-print fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[85vw] max-w-[320px] flex-col border-r border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <span className="text-sm font-bold text-[var(--text-primary)]">
                Mục lục Rust Tiếng Việt
              </span>
              <button
                type="button"
                aria-label="Đóng mục lục"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{sidebarContent}</div>
          </div>
        </div>
      )}
    </>
  );
}
