import { useMemo, useState } from 'react';
import {
  Play,
  Copy,
  Check,
  Eye,
  EyeOff,
  Pencil,
  RotateCcw,
  Loader2,
  ExternalLink,
  Trash2,
  Terminal,
  AlertTriangle,
} from 'lucide-react';
import {
  buildPlaygroundUrl,
  detectCrateType,
  parseRustHiddenLines,
} from '@/utils/rust-code';
import FerrisBadge, { type FerrisStatus } from './FerrisBadge';

interface RustCodeBlockProps {
  code: string;
  listing?: string;
  filename?: string;
  caption?: string;
  status?: FerrisStatus;
  runnable?: boolean;
  editable?: boolean;
  language?: string;
}

interface PlaygroundResponse {
  success: boolean;
  stdout: string;
  stderr: string;
}

export default function RustCodeBlock({
  code,
  listing,
  filename,
  caption,
  status,
  runnable = true,
  editable = true,
  language = 'rust',
}: RustCodeBlockProps) {
  const parsed = useMemo(() => parseRustHiddenLines(code), [code]);

  const [showHidden, setShowHidden] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCode, setEditedCode] = useState<string>(parsed.fullCode);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<{
    success: boolean;
    stdout: string;
    stderr: string;
    networkError?: string;
  } | null>(null);

  const isModified = editedCode !== parsed.fullCode;
  const displayedCode = isEditing
    ? editedCode
    : isModified
      ? editedCode
      : showHidden
        ? parsed.fullCode
        : parsed.visibleCode;

  const executableCode = isModified ? editedCode : parsed.fullCode;
  const isRust = language === 'rust';

  const handleCopy = async () => {
    try {
      const textToCopy = showHidden || isModified ? executableCode : parsed.visibleCode;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleReset = () => {
    setEditedCode(parsed.fullCode);
    setOutput(null);
  };

  const handleRun = async () => {
    if (!isRust || isRunning) return;
    setIsRunning(true);
    setOutput(null);

    try {
      const crateType = detectCrateType(executableCode);
      const response = await fetch('https://play.rust-lang.org/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          channel: 'stable',
          mode: 'debug',
          edition: '2024',
          crateType,
          tests: false,
          code: executableCode,
          backtrace: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Rust Playground trả về mã lỗi HTTP ${response.status}`);
      }

      const data = (await response.json()) as PlaygroundResponse;
      setOutput({
        success: Boolean(data.success),
        stdout: data.stdout ?? '',
        stderr: data.stderr ?? '',
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Không thể kết nối tới Rust Playground.';
      setOutput({
        success: false,
        stdout: '',
        stderr: '',
        networkError: `${message} Kiểm tra kết nối mạng hoặc mở trực tiếp trên play.rust-lang.org.`,
      });
    } finally {
      setIsRunning(false);
    }
  };

  const displayedLines = displayedCode.split('\n');

  return (
    <figure
      data-testid="rust-code-block"
      className="not-prose my-6 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)] shadow-xs"
    >
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {listing && (
            <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
              {listing}
            </span>
          )}
          {filename && (
            <code className="rounded bg-[var(--bg-page)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              {filename}
            </code>
          )}
          {!listing && !filename && (
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {language} {isRust ? '· 2024' : ''}
            </span>
          )}
          {status && <FerrisBadge status={status} />}
        </div>

        {/* Action Controls */}
        <div className="no-print flex flex-wrap items-center gap-1.5">
          {isRust && parsed.hasHiddenLines && !isEditing && !isModified && (
            <button
              type="button"
              data-testid="toggle-hidden-lines"
              onClick={() => setShowHidden((prev) => !prev)}
              aria-pressed={showHidden}
              title={
                showHidden
                  ? 'Ẩn các dòng khung (# fn main)'
                  : `Hiện thêm ${parsed.hiddenLineCount} dòng khung bị ẩn`
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {showHidden ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Ẩn dòng khung</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Hiện toàn bộ ({parsed.hiddenLineCount})</span>
                </>
              )}
            </button>
          )}

          {isRust && editable && (
            <button
              type="button"
              data-testid="toggle-edit-code"
              onClick={() => setIsEditing((prev) => !prev)}
              aria-pressed={isEditing}
              title="Sửa trực tiếp mã nguồn để thử nghiệm"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition cursor-pointer ${
                isEditing
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isEditing ? 'Xem' : 'Sửa code'}</span>
            </button>
          )}

          {isModified && (
            <button
              type="button"
              data-testid="reset-code"
              onClick={handleReset}
              title="Khôi phục đoạn code gốc"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Khôi phục</span>
            </button>
          )}

          <button
            type="button"
            data-testid="copy-code"
            onClick={handleCopy}
            title="Sao chép mã nguồn"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                <span className="hidden sm:inline text-[var(--success)]">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sao chép</span>
              </>
            )}
          </button>

          {isRust && runnable && (
            <button
              type="button"
              data-testid="run-rust-code"
              onClick={handleRun}
              disabled={isRunning}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Đang chạy...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Chạy thử</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Ferris Status Helper Strip */}
      {status && (
        <div
          className={`flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2 text-xs ${
            status === 'does_not_compile'
              ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
              : status === 'panics'
                ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                : 'bg-[var(--info-soft)] text-[var(--info)]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>
            {status === 'does_not_compile'
              ? 'Đoạn mã minh họa lỗi biên dịch — bạn có thể bấm "Chạy thử" để xem thông báo từ rustc hoặc bấm "Sửa code" để tự sửa!'
              : status === 'panics'
                ? 'Đoạn mã biên dịch thành công nhưng sẽ gây panic! khi thực thi để minh họa cơ chế bảo vệ của Rust.'
                : 'Đoạn mã chạy được nhưng chưa mang lại hành vi tốt nhất — đọc phần phân tích bên dưới để cải thiện.'}
          </span>
        </div>
      )}

      {/* Code Area or Inline Editor */}
      {isEditing ? (
        <div className="p-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Đang chỉnh sửa mã nguồn (Rust Edition 2024)</span>
            <span>Bấm "Chạy thử" để biên dịch và kiểm tra ngay</span>
          </div>
          <textarea
            value={editedCode}
            onChange={(e) => setEditedCode(e.target.value)}
            aria-label="Trình chỉnh sửa mã Rust"
            spellCheck={false}
            rows={Math.max(5, Math.min(24, editedCode.split('\n').length + 1))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] p-3 font-mono text-[13.5px] leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <pre
            data-testid="rust-code-pre"
            className="!m-0 !border-0 !bg-transparent px-4 py-3.5 font-mono text-[13.5px] leading-[1.65] text-[var(--text-primary)]"
          >
            <code>
              {displayedLines.map((line, i) => (
                <div key={i} className="table-row">
                  <span
                    aria-hidden="true"
                    className="table-cell select-none pr-4 text-right text-[11.5px] text-[var(--text-muted)]/70"
                  >
                    {i + 1}
                  </span>
                  <span className="table-cell whitespace-pre">{line || ' '}</span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      )}

      {/* Playground Output Panel */}
      {output && (
        <div
          data-testid="rust-code-output"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span
                className={
                  output.networkError
                    ? 'text-[var(--warning)]'
                    : output.success
                      ? 'text-[var(--success)]'
                      : 'text-[var(--danger)]'
                }
              >
                {output.networkError
                  ? 'Không thể kết nối Rust Playground'
                  : output.success
                    ? 'Biên dịch & chạy thành công (Edition 2024)'
                    : 'Trình biên dịch rustc báo lỗi / cảnh báo'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={buildPlaygroundUrl(executableCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)] hover:text-[var(--accent)]"
              >
                <span>Mở trên Playground</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                aria-label="Xóa kết quả chạy"
                onClick={() => setOutput(null)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Xóa</span>
              </button>
            </div>
          </div>

          {output.networkError && (
            <p className="text-xs leading-relaxed text-[var(--warning)]">
              {output.networkError}
            </p>
          )}

          {output.stdout && (
            <div className="mt-1.5">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                stdout
              </div>
              <pre className="!m-0 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                {output.stdout}
              </pre>
            </div>
          )}

          {output.stderr && (
            <div className="mt-2">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                stderr / thông báo từ rustc
              </div>
              <pre className="!m-0 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                {output.stderr}
              </pre>
            </div>
          )}

          {!output.networkError && !output.stdout && !output.stderr && (
            <p className="text-xs italic text-[var(--text-muted)]">
              (Chương trình kết thúc bình thường và không in gì ra stdout.)
            </p>
          )}
        </div>
      )}

      {/* Caption footer */}
      {caption && (
        <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-4 py-2 text-xs text-[var(--text-secondary)]">
          {listing && <strong className="mr-1.5 text-[var(--text-primary)]">{listing}:</strong>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
