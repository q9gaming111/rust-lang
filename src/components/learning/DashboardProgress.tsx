import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
  BookMarked,
  Search,
} from 'lucide-react';
import {
  ALL_BOOK_PAGES,
  LEARNING_TRACKS,
  getBookPath,
  getPageBySlug,
  getPagesByTrack,
} from '@/data/book-structure';
import {
  getProgressSnapshot,
  subscribeProgress,
  type ProgressSnapshot,
} from '@/utils/progress-store';
import glossaryData from '@/data/glossary.json';
import { matchesVietnameseFilter } from '@/utils/vn-search';

interface GlossaryItem {
  id: string;
  en: string;
  vi: string;
  short: string;
}

const GLOSSARY = glossaryData as GlossaryItem[];

export default function DashboardProgress() {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>({
    completedSlugs: [],
    lastVisitedSlug: null,
  });
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [showAllGlossary, setShowAllGlossary] = useState(false);

  useEffect(() => {
    setSnapshot(getProgressSnapshot());
    return subscribeProgress(setSnapshot);
  }, []);

  const completedSet = useMemo(
    () => new Set(snapshot.completedSlugs),
    [snapshot.completedSlugs]
  );

  const totalPages = ALL_BOOK_PAGES.length;
  const completedCount = snapshot.completedSlugs.length;
  const overallPercent = totalPages > 0 ? Math.round((completedCount / totalPages) * 100) : 0;

  const lastVisitedPage = snapshot.lastVisitedSlug
    ? getPageBySlug(snapshot.lastVisitedSlug)
    : undefined;

  const filteredGlossary = useMemo(() => {
    const list = GLOSSARY.filter((item) =>
      matchesVietnameseFilter(`${item.en} ${item.vi} ${item.short}`, glossaryQuery)
    );
    return showAllGlossary || glossaryQuery.trim() ? list : list.slice(0, 8);
  }, [glossaryQuery, showAllGlossary]);

  return (
    <div className="space-y-12">
      {/* Dynamic Continue Learning + Personal Stats */}
      <section
        aria-label="Tiếp tục học và tiến độ cá nhân"
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {/* Continue Learning Card */}
        <div
          data-testid="continue-learning-card"
          className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-2"
        >
          {lastVisitedPage ? (
            <>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Tiếp tục bài đang học</span>
                </div>
                <h2 className="mt-3 text-xl font-extrabold text-[var(--text-primary)]">
                  {lastVisitedPage.number ? `${lastVisitedPage.number} ` : ''}
                  {lastVisitedPage.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {lastVisitedPage.summary}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={getBookPath(lastVisitedPage.slug)}
                  data-testid="continue-learning-link"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[var(--accent-hover)]"
                >
                  <span>Đọc tiếp bài này</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={getBookPath('ch01-00-getting-started')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]"
                >
                  <span>Bắt đầu từ Chương 1</span>
                </a>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Gợi ý cho người mới bắt đầu</span>
                </div>
                <h2 className="mt-3 text-xl font-extrabold text-[var(--text-primary)]">
                  Bắt đầu hành trình chinh phục Rust ngay hôm nay
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Bạn chưa mở bài học nào. Hãy đọc nhanh phần <strong>Giới thiệu</strong> để hiểu ký hiệu cua Ferris, hoặc bắt tay ngay vào <strong>Chương 1: Cài đặt &amp; Hello, Cargo!</strong>
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={getBookPath('ch01-00-getting-started')}
                  data-testid="continue-learning-link"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[var(--accent-hover)]"
                >
                  <span>Bắt đầu từ Chương 1</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={getBookPath('ch00-00-introduction')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]"
                >
                  <span>Đọc phần Giới thiệu</span>
                </a>
              </div>
            </>
          )}
        </div>

        {/* Personal Progress Summary Card */}
        <div
          data-testid="dashboard-progress-summary"
          className="surface-card flex flex-col justify-between rounded-2xl p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Tiến độ cá nhân
              </span>
              <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[var(--text-primary)]">
                {overallPercent}%
              </span>
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                ({completedCount} / {totalPages} bài)
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            Tiến độ được lưu cục bộ trên trình duyệt của bạn. Bấm{' '}
            <strong className="text-[var(--text-secondary)]">"Đánh dấu đã hiểu"</strong>{' '}
            ở cuối mỗi bài để theo dõi lộ trình học.
          </p>
        </div>
      </section>

      {/* 5 Learning Tracks Roadmap */}
      <section aria-label="Lộ trình 5 Chặng học Rust">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <Compass className="h-4 w-4" />
              <span>Lộ trình chuẩn The Rust Book (2024 Edition)</span>
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              5 Chặng học từ Cơ bản đến Hệ thống Đa luồng
            </h2>
          </div>
          <a
            href="/print"
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Xem toàn bộ 21 chương &amp; 7 phụ lục →
          </a>
        </div>

        <div
          data-testid="learning-tracks-grid"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {LEARNING_TRACKS.map((track) => {
            const trackPages = getPagesByTrack(track.id);
            const trackCompleted = trackPages.filter((p) => completedSet.has(p.slug)).length;
            const trackPercent =
              trackPages.length > 0
                ? Math.round((trackCompleted / trackPages.length) * 100)
                : 0;
            const firstChapter = track.chapters[0];
            const completeLessonsInTrack = trackPages.filter((p) => p.isComplete).length;

            return (
              <div
                key={track.id}
                data-testid={`track-card-${track.id}`}
                className="surface-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-[var(--accent-border)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
                      {track.badge}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                      {track.chapterRange}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold leading-snug text-[var(--text-primary)]">
                    {track.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {track.description}
                  </p>

                  {/* Chapter links inside track */}
                  <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                    {track.chapters.map((ch) => (
                      <li key={ch.slug} className="flex items-center justify-between gap-2 text-xs">
                        <a
                          href={getBookPath(ch.slug)}
                          className="truncate font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition"
                        >
                          <span className="mr-1 font-mono text-[var(--text-muted)]">
                            {ch.number}
                          </span>
                          {ch.title}
                        </a>
                        {ch.isComplete ? (
                          <span className="shrink-0 rounded bg-[var(--success-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--success)]">
                            Chi tiết
                          </span>
                        ) : (
                          <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                            Khung
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Track Progress Footer */}
                <div className="mt-5 border-t border-[var(--border-subtle)] pt-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--text-muted)]">
                      Hoàn thành: {trackCompleted}/{trackPages.length} bài
                    </span>
                    <span className="text-[var(--accent)]">{trackPercent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${trackPercent}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {completeLessonsInTrack > 0
                        ? `${completeLessonsInTrack} bài biên soạn sâu`
                        : 'Đủ khung chương trình 100%'}
                    </span>
                    {firstChapter && (
                      <a
                        href={getBookPath(firstChapter.slug)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
                      >
                        <span>Vào học</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Glossary Reference Section */}
      <section
        id="tu-dien-thuat-ngu"
        aria-label="Từ điển thuật ngữ Rust Anh - Việt"
        className="surface-card rounded-2xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <BookMarked className="h-4 w-4" />
              <span>Từ điển song ngữ ({GLOSSARY.length} thuật ngữ cốt lõi)</span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
              Tra cứu nhanh Thuật ngữ Rust Anh – Việt
            </h2>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Lọc thuật ngữ (VD: ownership, muon)..."
              aria-label="Lọc từ điển thuật ngữ Rust"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredGlossary.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-bold text-[var(--accent)]">
                  {item.en}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                {item.vi}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.short}
              </p>
            </div>
          ))}
        </div>

        {!glossaryQuery.trim() && GLOSSARY.length > 8 && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowAllGlossary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {showAllGlossary
                  ? 'Thu gọn từ điển'
                  : `Xem toàn bộ ${GLOSSARY.length} thuật ngữ Rust`}
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
