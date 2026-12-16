import { useMemo, useRef, useState, type UIEvent } from 'react';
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
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import {
  buildPlaygroundUrl,
  detectCrateType,
  parseRustHiddenLines,
} from '@/utils/rust-code';
import {
  rustTokenClass,
  tokenizeRustLines,
  type RustToken,
} from '@/utils/rust-highlight';
import {
  rustcSegmentClass,
  tokenizeRustcOutput,
} from '@/utils/rustc-output-highlight';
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

function renderRustTokens(tokens: RustToken[]) {
  return tokens.map((token, idx) => {
    const cls = rustTokenClass(token.type);
    if (!cls) {
      return <span key={idx}>{token.text}</span>;
    }
    return (
      <span key={idx} className={cls}>
        {token.text}
      </span>
    );
  });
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

  const highlightPreRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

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

  const highlightedDisplayLines = useMemo(() => {
    if (!isRust) {
      return displayedCode.split('\n').map((line) => [{ type: 'plain' as const, text: line }]);
    }
    return tokenizeRustLines(displayedCode);
  }, [displayedCode, isRust]);

  const highlightedEditedLines = useMemo(() => {
    if (!isEditing) return [];
    if (!isRust) {
      return editedCode.split('\n').map((line) => [{ type: 'plain' as const, text: line }]);
    }
    return tokenizeRustLines(editedCode);
  }, [editedCode, isEditing, isRust]);

  const highlightedStderr = useMemo(() => {
    if (!output?.stderr) return [];
    return tokenizeRustcOutput(output.stderr);
  }, [output?.stderr]);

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

  const handleEditorScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    if (highlightPreRef.current) {
      highlightPreRef.current.scrollTop = target.scrollTop;
      highlightPreRef.current.scrollLeft = target.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = target.scrollTop;
    }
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

  const statusCardClass = status ? `pg-card-status-${status}` : '';
  const editorLineCount = Math.max(1, highlightedEditedLines.length);
  const editorRows = Math.max(5, Math.min(24, editorLineCount + 1));

  return (
    <figure
      data-testid="rust-code-block"
      data-status={status ?? 'normal'}
      className={`not-prose my-6 overflow-hidden rounded-xl border border-[var(--pg-border)] bg-[var(--pg-code-bg)] shadow-xs ${statusCardClass}`}
    >
      {/* Top Header Bar */}
      <div
        data-testid="rust-code-header"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pg-border)] bg-[var(--pg-header-bg)] px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {listing && (
            <span className="pg-listing-pill rounded-full px-2.5 py-0.5 text-xs font-bold">
              {listing}
            </span>
          )}
          {filename && (
            <code className="rounded-md bg-[var(--pg-code-bg)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] border border-[var(--pg-border)]">
              {filename}
            </code>
          )}
          {!listing && !filename && (
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--pg-muted-text)]">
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
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition cursor-pointer ${
                showHidden
                  ? 'border-[var(--pg-pill-border)] bg-[var(--pg-pill-bg)] text-[var(--pg-pill-text)] font-semibold'
                  : 'border-[var(--pg-border)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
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
                  ? 'border-[var(--pg-edit-active-border)] bg-[var(--pg-edit-active-bg)] text-[var(--pg-edit-active-text)] font-semibold'
                  : 'border-[var(--pg-border)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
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
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--pg-border)] bg-[var(--bg-page)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)] cursor-pointer"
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
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition cursor-pointer ${
              copied
                ? 'border-[var(--pg-copy-ok-border)] bg-[var(--pg-copy-ok-bg)] text-[var(--pg-copy-ok-text)]'
                : 'border-[var(--pg-border)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Đã chép</span>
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
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--pg-run-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--pg-run-text)] shadow-xs transition hover:bg-[var(--pg-run-hover)] disabled:opacity-60 cursor-pointer"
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
          className={`flex items-center gap-2 border-b border-[var(--pg-border)] px-3.5 py-2 text-xs ${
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

      {/* Code Area or Syntax-Highlighted Live Editor */}
      {isEditing ? (
        <div className="bg-[var(--pg-code-bg)] p-3" data-testid="rust-editor-container">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--pg-edit-active-text)]">
              <span className="h-2 w-2 rounded-full bg-[var(--pg-edit-ring)]" aria-hidden="true" />
              <span>Đang chỉnh sửa mã nguồn (Rust Edition 2024)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-[var(--pg-muted-text)]">
                Bấm &ldquo;Chạy thử&rdquo; để biên dịch ngay
              </span>
              {isModified && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--pg-border)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Hoàn tác</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--pg-border)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3 w-3" />
                <span>Đóng</span>
              </button>
            </div>
          </div>

          <div className="pg-editor-shell flex overflow-hidden rounded-lg">
            {/* Synchronized Line Numbers */}
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="pg-editor-gutter shrink-0"
            >
              {Array.from({ length: editorLineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            {/* Overlay: Colored <pre> beneath transparent <textarea> */}
            <div className="relative flex-1 min-w-0 overflow-hidden">
              <pre
                ref={highlightPreRef}
                aria-hidden="true"
                data-testid="rust-editor-highlight"
                className="pg-editor-layer pg-editor-highlight"
              >
                <code>
                  {highlightedEditedLines.map((lineTokens, idx) => (
                    <span key={idx}>
                      {renderRustTokens(lineTokens)}
                      {idx < highlightedEditedLines.length - 1 ? '\n' : ' '}
                    </span>
                  ))}
                </code>
              </pre>
              <textarea
                data-testid="rust-code-editor"
                value={editedCode}
                onChange={(e) => setEditedCode(e.target.value)}
                onScroll={handleEditorScroll}
                aria-label="Trình chỉnh sửa mã Rust"
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                rows={editorRows}
                className="pg-editor-layer pg-editor-textarea"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-[var(--pg-code-bg)]">
          <pre
            data-testid="rust-code-pre"
            className="pg-code-pre m-0 border-0 bg-transparent px-0 py-3 font-mono text-[13.5px] leading-[22px] text-[var(--text-primary)]"
          >
            <code className="block w-full min-w-max">
              {highlightedDisplayLines.map((lineTokens, i) => {
                const isHiddenContext =
                  !isModified && showHidden && Boolean(parsed.lines[i]?.hidden);
                return (
                  <div
                    key={i}
                    data-hidden-context={isHiddenContext ? 'true' : undefined}
                    className={`flex items-stretch ${isHiddenContext ? 'pg-line-hidden-context' : ''}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pg-line-num shrink-0 select-none border-r border-[var(--pg-gutter-border)] pl-3 pr-2.5 text-right text-[11.5px] leading-[22px] text-[var(--pg-gutter-text)] min-w-[2.75rem]"
                    >
                      {i + 1}
                    </span>
                    <span className="pg-line-content flex-1 whitespace-pre pl-3.5 pr-4">
                      {lineTokens.length > 0 ? renderRustTokens(lineTokens) : ' '}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      )}

      {/* Playground Console Output Panel */}
      {output && (
        <div
          data-testid="rust-code-output"
          className="border-t-2 border-[var(--pg-border)] bg-[var(--pg-console-bg)] px-4 py-3.5"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Terminal className="h-3.5 w-3.5 text-[var(--pg-muted-text)]" />
              <span
                data-testid="rust-output-status"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold ${
                  output.networkError
                    ? 'border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)]'
                    : output.success
                      ? 'border-[var(--success)]/35 bg-[var(--success-soft)] text-[var(--success)]'
                      : 'border-[var(--danger)]/35 bg-[var(--danger-soft)] text-[var(--danger)]'
                }`}
              >
                {output.networkError ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Không thể kết nối Rust Playground</span>
                  </>
                ) : output.success ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Biên dịch &amp; chạy thành công (Edition 2024)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Lỗi biên dịch / Panic (rustc)</span>
                  </>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={buildPlaygroundUrl(executableCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--pg-muted-text)] hover:text-[var(--accent)]"
              >
                <span>Mở trên Playground</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                aria-label="Xóa kết quả chạy"
                onClick={() => setOutput(null)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-[var(--pg-muted-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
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
            <div className="mt-2">
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--success)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
                <span>stdout</span>
              </div>
              <pre
                data-testid="rust-output-stdout"
                className="m-0 overflow-x-auto rounded-lg border border-[var(--pg-border)] border-l-[3px] border-l-[var(--success)] bg-[var(--pg-code-bg)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]"
              >
                {output.stdout}
              </pre>
            </div>
          )}

          {output.stderr && (
            <div className="mt-2.5">
              <div
                className={`mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                  output.success ? 'text-[var(--warning)]' : 'text-[var(--danger)]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    output.success ? 'bg-[var(--warning)]' : 'bg-[var(--danger)]'
                  }`}
                  aria-hidden="true"
                />
                <span>stderr / thông báo từ rustc</span>
              </div>
              <pre
                data-testid="rust-output-stderr"
                className={`m-0 overflow-x-auto rounded-lg border border-[var(--pg-border)] border-l-[3px] bg-[var(--pg-code-bg)] p-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)] ${
                  output.success
                    ? 'border-l-[var(--warning)]'
                    : 'border-l-[var(--danger)]'
                }`}
              >
                <code>
                  {highlightedStderr.map((line, lineIdx) => (
                    <span key={lineIdx}>
                      {line.segments.map((seg, segIdx) => {
                        const cls = rustcSegmentClass(seg.type);
                        return cls ? (
                          <span key={segIdx} className={cls}>
                            {seg.text}
                          </span>
                        ) : (
                          <span key={segIdx}>{seg.text}</span>
                        );
                      })}
                      {lineIdx < highlightedStderr.length - 1 ? '\n' : ''}
                    </span>
                  ))}
                </code>
              </pre>
            </div>
          )}

          {!output.networkError && !output.stdout && !output.stderr && (
            <p className="text-xs italic text-[var(--pg-muted-text)]">
              (Chương trình kết thúc bình thường và không in gì ra stdout.)
            </p>
          )}
        </div>
      )}

      {/* Caption footer */}
      {caption && (
        <figcaption className="border-t border-[var(--pg-border)] bg-[var(--pg-header-bg)]/60 px-4 py-2 text-xs text-[var(--text-secondary)]">
          {listing && <strong className="mr-1.5 text-[var(--text-primary)]">{listing}:</strong>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
