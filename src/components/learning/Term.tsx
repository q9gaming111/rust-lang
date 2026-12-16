import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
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

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const VIEWPORT_PADDING = 12;

export function computePopoverHorizontalOffset(
  triggerLeft: number,
  triggerWidth: number,
  popoverWidth: number,
  viewportWidth: number,
  padding = VIEWPORT_PADDING
): number {
  const centeredLeft = triggerLeft + triggerWidth / 2 - popoverWidth / 2;
  const maxLeft = viewportWidth - padding - popoverWidth;
  const clampedLeft =
    maxLeft < padding
      ? (viewportWidth - popoverWidth) / 2
      : Math.min(Math.max(centeredLeft, padding), maxLeft);
  return Math.round(clampedLeft - centeredLeft);
}

interface TermProps {
  id: string;
  children?: ReactNode;
}

export default function Term({ id, children }: TermProps) {
  const entry = GLOSSARY_MAP.get(id);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [horizontalOffset, setHorizontalOffset] = useState(0);
  const [placeBelow, setPlaceBelow] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const popoverRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  const open = pinned || hovered;

  const closeAll = useCallback(() => {
    setPinned(false);
    setHovered(false);
  }, []);

  const updatePopoverPosition = useCallback(() => {
    const container = containerRef.current;
    const popover = popoverRef.current;
    if (!container || !popover) return;

    const triggerRect = container.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = window.innerHeight;

    const nextOffset = computePopoverHorizontalOffset(
      triggerRect.left,
      triggerRect.width,
      popoverRect.width,
      viewportWidth
    );
    setHorizontalOffset(nextOffset);

    const spaceAbove = triggerRect.top;
    const spaceBelow = viewportHeight - triggerRect.bottom;
    const neededHeight = popoverRect.height + 16;
    setPlaceBelow(spaceAbove < neededHeight && spaceBelow > spaceAbove);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      setHorizontalOffset(0);
      setPlaceBelow(false);
      return;
    }

    updatePopoverPosition();

    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, { passive: true });
    return () => {
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition);
    };
  }, [open, updatePopoverPosition]);

  useEffect(() => {
    if (!open) return;

    const onOutsidePointer = (e: Event) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeAll();
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll();
    };

    document.addEventListener('pointerdown', onOutsidePointer);
    document.addEventListener('mousedown', onOutsidePointer);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePointer);
      document.removeEventListener('mousedown', onOutsidePointer);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open, closeAll]);

  if (!entry) {
    return <span className="font-semibold text-[var(--accent)]">{children ?? id}</span>;
  }

  const handlePointerEnter = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === 'mouse') {
      setHovered(true);
    }
  };

  const handlePointerLeave = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === 'mouse') {
      setHovered(false);
    }
  };

  const handleClick = () => {
    if (pinned) {
      closeAll();
    } else {
      setPinned(true);
    }
  };

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        data-testid={`term-${id}`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={handleClick}
        className="inline cursor-pointer border-b border-dashed border-[var(--accent)] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)] rounded-xs px-0.5"
      >
        {children ?? `${entry.vi} (${entry.en})`}
      </button>

      {open && (
        <span
          ref={popoverRef}
          id={tooltipId}
          role="tooltip"
          data-testid={`term-popover-${id}`}
          style={{
            transform: `translateX(calc(-50% + ${horizontalOffset}px))`,
          }}
          className={`absolute left-1/2 z-40 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 text-left text-xs font-normal leading-relaxed text-[var(--text-primary)] shadow-xl ${
            placeBelow ? 'top-full mt-2' : 'bottom-full mb-2'
          }`}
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
