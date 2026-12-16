import { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import {
  isSlugCompleted,
  subscribeProgress,
  toggleSlugCompleted,
} from '@/utils/progress-store';

interface ProgressToggleProps {
  slug: string;
  lessonTitle?: string;
}

export default function ProgressToggle({ slug, lessonTitle }: ProgressToggleProps) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setCompleted(isSlugCompleted(slug));
    return subscribeProgress((snap) => {
      setCompleted(snap.completedSlugs.includes(slug));
    });
  }, [slug]);

  const handleToggle = () => {
    const next = toggleSlugCompleted(slug);
    setCompleted(next);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
      <div className="min-w-0">
        <div className="text-sm font-bold text-[var(--text-primary)]">
          {completed ? 'Bạn đã hoàn thành bài học này!' : 'Bạn đã nắm vững nội dung bài này?'}
        </div>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          {completed
            ? `Đã lưu trạng thái hoàn thành${lessonTitle ? ` cho "${lessonTitle}"` : ''} vào tiến độ cá nhân.`
            : 'Đánh dấu hoàn thành để cập nhật thanh tiến độ ở mục lục và Trang chủ.'}
        </p>
      </div>

      <button
        type="button"
        data-testid="progress-toggle"
        aria-pressed={completed}
        onClick={handleToggle}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
          completed
            ? 'border border-[var(--success)]/45 bg-[var(--success-soft)] text-[var(--success)] hover:opacity-90'
            : 'bg-[var(--accent)] text-white shadow-xs hover:bg-[var(--accent-hover)]'
        }`}
      >
        {completed ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            <span>Đã hiểu · Hoàn thành ✓</span>
          </>
        ) : (
          <>
            <Circle className="h-4 w-4" />
            <span>Đánh dấu đã hiểu</span>
          </>
        )}
      </button>
    </div>
  );
}
