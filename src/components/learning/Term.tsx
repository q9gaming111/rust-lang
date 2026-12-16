import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import glossaryData from '@/data/glossary.json';

export interface GlossaryEntry {
  id: string;
  en: string;
  vi: string;
  short: string;
}

const GLOSSARY_MAP = new Map<string, GlossaryEntry>(
  (glossaryData as GlossaryEntry[]).map((entry) => [entry.id, entry])
);

interface TermProps {
  id: string;
  children?: ReactNode;
}

export default function Term({ id, children }: TermProps) {
  const entry = GLOSSARY_MAP.get(id);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  if (!entry) {
    return <span className="font-semibold text-[var(--accent)]">{children ?? id}</span>;
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        data-testid={`term-${id}`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="inline cursor-pointer border-b border-dashed border-[var(--accent)] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)] rounded-xs px-0.5"
      >
        {children ?? `${entry.vi} (${entry.en})`}
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          data-testid={`term-popover-${id}`}
          className="absolute bottom-full left-1/2 z-40 mb-2 w-72 max-w-[85vw] -translate-x-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 text-left text-xs font-normal leading-relaxed text-[var(--text-primary)] shadow-xl"
        >
          <span className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
            <strong className="font-bold text-[var(--accent)]">{entry.en}</strong>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              {entry.vi}
            </span>
          </span>
          <span className="mt-1.5 block text-[var(--text-secondary)]">
            {entry.short}
          </span>
        </span>
      )}
    </span>
  );
}
