import { Fragment, useState, type ReactNode } from 'react';
import { CheckCircle2, XCircle, RotateCcw, HelpCircle } from 'lucide-react';

export interface InlineCodeSegment {
  type: 'text' | 'code';
  content: string;
}

export function parseInlineCodeSegments(text: string): InlineCodeSegment[] {
  const segments: InlineCodeSegment[] = [];
  const pattern = /`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'code', content: match[1] });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return segments;
}

function renderInlineCode(text: string): ReactNode {
  return parseInlineCodeSegments(text).map((segment, index) =>
    segment.type === 'code' ? (
      <code
        key={index}
        className="mx-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-code)] px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[var(--accent)] break-words"
      >
        {segment.content}
      </code>
    ) : (
      <Fragment key={index}>{segment.content}</Fragment>
    )
  );
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LessonQuizProps {
  title?: string;
  questions: QuizQuestion[];
}

export default function LessonQuiz({
  title = 'Kiểm tra nhanh kiến thức',
  questions,
}: LessonQuizProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered =
    questions.length > 0 &&
    questions.every((_, idx) => typeof answers[idx] === 'number');

  const correctCount = questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      data-testid="lesson-quiz"
      aria-label={title}
      className="not-prose my-8 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--text-primary)]">
          <HelpCircle className="h-5 w-5 text-[var(--accent)]" />
          <span>{title}</span>
        </h3>
        <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-muted)]">
          {questions.length} câu hỏi
        </span>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isCorrect = submitted && picked === q.correctIndex;

          return (
            <div key={qIdx} data-testid={`quiz-question-${qIdx}`} className="space-y-2.5">
              <p className="text-sm font-bold leading-relaxed text-[var(--text-primary)]">
                <span className="mr-1.5 text-[var(--accent)]">Câu {qIdx + 1}.</span>
                {renderInlineCode(q.question)}
              </p>

              <div role="radiogroup" aria-label={`Lựa chọn cho câu ${qIdx + 1}`} className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let stateStyle =
                    'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]';

                  if (submitted) {
                    if (isRightOption) {
                      stateStyle =
                        'border-[var(--success)] bg-[var(--success-soft)] text-[var(--text-primary)] font-semibold';
                    } else if (isSelected && !isRightOption) {
                      stateStyle =
                        'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--text-primary)]';
                    } else {
                      stateStyle =
                        'border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-[var(--text-muted)]';
                    }
                  } else if (isSelected) {
                    stateStyle =
                      'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={submitted}
                      data-testid={`quiz-q${qIdx}-opt${optIdx}`}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${stateStyle} ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 leading-relaxed">{renderInlineCode(opt)}</span>
                      {submitted && isRightOption && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                      )}
                      {submitted && isSelected && !isRightOption && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  data-testid={`quiz-explanation-${qIdx}`}
                  className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--text-primary)]'
                  }`}
                >
                  <strong className={isCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'}>
                    {isCorrect ? 'Chính xác! ' : 'Chưa đúng. '}
                  </strong>
                  <span>{renderInlineCode(q.explanation)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
        {!submitted ? (
          <button
            type="button"
            data-testid="quiz-submit"
            disabled={!allAnswered}
            onClick={() => setSubmitted(true)}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span
              data-testid="quiz-score"
              className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
            >
              Kết quả: {correctCount} / {questions.length} câu đúng
            </span>
            <button
              type="button"
              data-testid="quiz-reset"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Làm lại</span>
            </button>
          </div>
        )}

        {!submitted && !allAnswered && (
          <span className="text-xs text-[var(--text-muted)]">
            Chọn đáp án cho tất cả câu hỏi để kiểm tra
          </span>
        )}
      </div>
    </section>
  );
}
