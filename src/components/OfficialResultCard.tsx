import { CheckCircle2, Download, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SavedExamResultCard } from '../types/learning';
import { PASS_THRESHOLD } from '../utils/progression';
import {
  downloadResultCardPng,
  formatVerificationCode,
} from '../utils/resultCardExport';

interface OfficialResultCardProps {
  card: SavedExamResultCard;
  examTitle: string;
  statusHeadline?: string;
  levelLabel: string;
  kindLabel: string;
  attemptLabel: string;
  learnerName: string;
  formattedDate: string;
  accuracySummary: string;
  passedLabel: string;
  needsPassLabel: string;
  downloadLabel: string;
  passMarkLabel: string;
  testId?: string;
  downloadBtnTestId?: string;
  scoreTestId?: string;
  compact?: boolean;
  extraActions?: ReactNode;
}

export function OfficialResultCard({
  card,
  examTitle,
  statusHeadline,
  levelLabel,
  kindLabel,
  attemptLabel,
  learnerName,
  formattedDate,
  accuracySummary,
  passedLabel,
  needsPassLabel,
  downloadLabel,
  passMarkLabel,
  testId = 'settings-result-card-item',
  downloadBtnTestId = 'download-result-card-btn',
  scoreTestId,
  compact = false,
  extraActions,
}: OfficialResultCardProps) {
  const verificationCode = formatVerificationCode(card);
  const clampedScore = Math.max(0, Math.min(100, card.scorePercent));
  const ringRadius = compact ? 34 : 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - clampedScore / 100);
  const ringSize = compact ? 84 : 98;
  const ringCenter = ringSize / 2;

  const handleDownload = () => {
    downloadResultCardPng({
      card,
      examTitle,
      levelLabel,
      learnerName,
      formattedDate,
      kindLabel,
      passLabel: passedLabel,
      failLabel: needsPassLabel,
    });
  };

  return (
    <article
      data-testid={testId}
      className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-xs"
    >
      {/* Institutional Navy Header Band */}
      <div className="bg-slate-900 px-5 py-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="text-[11px] font-semibold tracking-wider text-blue-200 uppercase">
            Create Your Future · Official Score Report
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-300">
            <span>{formattedDate}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-200">{verificationCode}</span>
          </div>
        </div>
      </div>
      <div
        className={`h-[3px] w-full ${
          card.passed ? 'bg-emerald-500' : 'bg-amber-500'
        }`}
      />

      {/* Body: Candidate & Title + Score Ring */}
      <div className={compact ? 'p-5' : 'p-6 sm:p-7'}>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-600">
              <span className={card.kind === 'gate' ? 'font-semibold text-blue-700' : 'font-semibold text-slate-700'}>
                {kindLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{levelLabel}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono tabular-nums">{attemptLabel}</span>
            </div>

            <h3
              className={`font-display font-semibold text-slate-900 leading-snug text-balance ${
                compact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {examTitle}
            </h3>

            {statusHeadline && (
              <p
                className={`text-sm font-medium ${
                  card.passed ? 'text-emerald-800' : 'text-amber-800'
                }`}
              >
                {statusHeadline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">{learnerName}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono tabular-nums">{accuracySummary}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{passMarkLabel}</span>
            </div>
          </div>

          {/* Precision Score Ring */}
          <div className="flex items-center gap-4 sm:flex-col sm:gap-1.5 sm:text-center shrink-0">
            <div
              className={`relative flex items-center justify-center ${
                compact ? 'h-[84px] w-[84px]' : 'h-[98px] w-[98px]'
              }`}
            >
              <svg
                width={ringSize}
                height={ringSize}
                viewBox={`0 0 ${ringSize} ${ringSize}`}
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx={ringCenter}
                  cy={ringCenter}
                  r={ringRadius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={compact ? 7 : 8}
                />
                <circle
                  cx={ringCenter}
                  cy={ringCenter}
                  r={ringRadius}
                  fill="none"
                  stroke={card.passed ? '#059669' : '#D97706'}
                  strokeWidth={compact ? 7 : 8}
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span
                data-testid={scoreTestId}
                className={`absolute font-mono font-semibold tabular-nums text-slate-900 ${
                  compact ? 'text-lg' : 'text-xl'
                }`}
              >
                {card.scorePercent}%
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
              {card.passed ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="text-emerald-700">{passedLabel}</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="text-amber-700">{needsPassLabel}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Section Performance Breakdown (Clean hairline grid, no boxed sub-cards) */}
        {card.categoryBreakdown && card.categoryBreakdown.length > 0 && (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <div
              className={`grid grid-cols-2 gap-x-5 gap-y-3 ${
                card.categoryBreakdown.length >= 5 ? 'sm:grid-cols-5' : 'sm:grid-cols-4'
              }`}
            >
              {card.categoryBreakdown.map((cat) => {
                const catPct =
                  cat.total > 0 ? Math.round((cat.correct / cat.total) * 100) : 0;
                const barHex =
                  catPct >= PASS_THRESHOLD
                    ? '#059669'
                    : catPct >= 50
                      ? '#1D4ED8'
                      : '#D97706';
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-600 truncate">
                        {cat.category}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900 shrink-0">
                        {cat.correct}/{cat.total}
                      </span>
                    </div>
                    <svg
                      className="h-1.5 w-full block"
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect x="0" y="0" width="100" height="6" rx="3" fill="#E2E8F0" />
                      {catPct > 0 && (
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(4, catPct)}
                          height="6"
                          rx="3"
                          fill={barHex}
                        />
                      )}
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Action Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke={card.passed ? '#059669' : '#D97706'}
                strokeWidth="1.5"
                fill={card.passed ? '#ECFDF5' : '#FFFBEB'}
              />
              <circle
                cx="12"
                cy="12"
                r="6.5"
                stroke="#1E3A8A"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </svg>
            <span>Academic Assessment Board · CYF</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {extraActions}
            <button
              type="button"
              data-testid={downloadBtnTestId}
              onClick={handleDownload}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-700 hover:bg-blue-50 hover:text-blue-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloadLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
