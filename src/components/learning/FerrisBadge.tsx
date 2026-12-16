export type FerrisStatus = 'does_not_compile' | 'panics' | 'not_desired_behavior';

interface FerrisBadgeProps {
  status: FerrisStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  FerrisStatus,
  {
    label: string;
    description: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    expression: 'confused' | 'shocked' | 'thinking';
  }
> = {
  does_not_compile: {
    label: 'Không biên dịch được',
    description:
      'Code này cố tình không biên dịch được để minh họa quy tắc an toàn của Rust.',
    bgClass: 'bg-[var(--danger-soft)]',
    textClass: 'text-[var(--danger)]',
    borderClass: 'border-[var(--danger)]/35',
    expression: 'confused',
  },
  panics: {
    label: 'Gây Panic lúc chạy',
    description:
      'Code này biên dịch được nhưng sẽ dừng đột ngột (panic!) khi thực thi.',
    bgClass: 'bg-[var(--warning-soft)]',
    textClass: 'text-[var(--warning)]',
    borderClass: 'border-[var(--warning)]/35',
    expression: 'shocked',
  },
  not_desired_behavior: {
    label: 'Chưa đúng ý muốn',
    description:
      'Code này biên dịch và chạy được nhưng cho kết quả chưa đúng hành vi mong muốn.',
    bgClass: 'bg-[var(--info-soft)]',
    textClass: 'text-[var(--info)]',
    borderClass: 'border-[var(--info)]/35',
    expression: 'thinking',
  },
};

function FerrisIcon({ expression }: { expression: 'confused' | 'shocked' | 'thinking' }) {
  return (
    <svg
      viewBox="0 0 36 26"
      className="h-5 w-7 shrink-0"
      aria-hidden="true"
      fill="none"
    >
      {/* Claws */}
      <path
        d="M5 12C2 9 2 5 6 5C8 5 9 7 8 9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M31 12C34 9 34 5 30 5C28 5 27 7 28 9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Legs */}
      <path d="M9 20L6 24M13 21L11 25M27 20L30 24M23 21L25 25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Crab shell */}
      <ellipse cx="18" cy="14" rx="11.5" ry="7.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
      {/* Eyes */}
      <circle cx="14" cy="12" r="1.5" fill="currentColor" />
      <circle cx="22" cy="12" r="1.5" fill="currentColor" />
      {/* Mouth per status */}
      {expression === 'confused' && (
        <path d="M14.5 17C16 15.5 20 15.5 21.5 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
      {expression === 'shocked' && (
        <circle cx="18" cy="16.8" r="1.8" stroke="currentColor" strokeWidth="1.5" />
      )}
      {expression === 'thinking' && (
        <path d="M15 16.8H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

export default function FerrisBadge({ status, compact = false }: FerrisBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      data-testid={`ferris-badge-${status}`}
      title={meta.description}
      aria-label={`${meta.label}: ${meta.description}`}
      className={`group relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      <FerrisIcon expression={meta.expression} />
      <span>{meta.label}</span>
      {!compact && (
        <span
          role="tooltip"
          className="pointer-events-none invisible absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2.5 text-left text-xs font-normal leading-relaxed text-[var(--text-primary)] opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100"
        >
          <strong className={`block font-semibold ${meta.textClass}`}>{meta.label}</strong>
          <span className="mt-0.5 block text-[var(--text-secondary)]">{meta.description}</span>
        </span>
      )}
    </span>
  );
}
