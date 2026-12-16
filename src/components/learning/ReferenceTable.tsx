import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { matchesVietnameseFilter } from '@/utils/vn-search';

export interface ReferenceRow {
  symbol: string;
  category: string;
  meaning: string;
  example?: string;
  note?: string;
}

interface ReferenceTableProps {
  rows: ReferenceRow[];
  placeholder?: string;
  symbolHeader?: string;
}

export default function ReferenceTable({
  rows,
  placeholder = 'Lọc theo ký hiệu, từ khóa hoặc mô tả tiếng Việt (VD: ..=, ?, async, muon)...',
  symbolHeader = 'Ký hiệu / Từ khóa',
}: ReferenceTableProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.category)));
    return ['Tất cả', ...unique];
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (selectedCategory !== 'Tất cả' && row.category !== selectedCategory) {
        return false;
      }
      if (!query.trim()) return true;
      const haystack = `${row.symbol} ${row.category} ${row.meaning} ${row.example ?? ''} ${row.note ?? ''}`;
      return matchesVietnameseFilter(haystack, query);
    });
  }, [rows, query, selectedCategory]);

  return (
    <div
      data-testid="reference-table"
      className="not-prose my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:p-5 shadow-xs"
    >
      {/* Search + Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-testid="reference-filter-input"
            aria-label="Lọc bảng tra cứu"
            placeholder={placeholder}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Xóa bộ lọc"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <span
          data-testid="reference-count"
          className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
        >
          Hiển thị {filteredRows.length} / {rows.length} mục
        </span>
      </div>

      {/* Category Filter Pills */}
      {categories.length > 2 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-[var(--bg-surface)] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5 whitespace-nowrap">
                {symbolHeader}
              </th>
              <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5 whitespace-nowrap">
                Nhóm
              </th>
              <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
                Ý nghĩa &amp; Cách dùng
              </th>
              <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5 whitespace-nowrap">
                Ví dụ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                  Không tìm thấy mục nào khớp với <strong>"{query}"</strong>.
                </td>
              </tr>
            ) : (
              filteredRows.map((row, idx) => (
                <tr
                  key={`${row.symbol}-${idx}`}
                  data-testid="reference-table-row"
                  className="transition hover:bg-[var(--bg-surface)]/65"
                >
                  <td className="px-3.5 py-2.5 align-top whitespace-nowrap">
                    <code className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent)]">
                      {row.symbol}
                    </code>
                  </td>
                  <td className="px-3.5 py-2.5 align-top whitespace-nowrap">
                    <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 align-top text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                    <div>{row.meaning}</div>
                    {row.note && (
                      <div className="mt-1 text-xs text-[var(--text-muted)]">{row.note}</div>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 align-top">
                    {row.example ? (
                      <code className="inline-block whitespace-nowrap rounded bg-[var(--bg-code)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)] border border-[var(--border-subtle)]">
                        {row.example}
                      </code>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
