import {
  Award,
  CheckCircle2,
  Download,
  Lock,
  Printer,
} from 'lucide-react';
import { useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { LEVEL_LIST } from '../data/levelsMeta';
import type { LevelId, UserProgress } from '../types/learning';
import {
  getAverageExamScore,
  isCourseCompleted,
  isLevelUnlocked,
  PASS_THRESHOLD,
} from '../utils/progression';

interface CertificateViewProps {
  progress: UserProgress;
  onUpdateLearnerName: (name: string) => void;
  onStartExam: (level: LevelId) => void;
}

export function CertificateView({
  progress,
  onUpdateLearnerName,
  onStartExam,
}: CertificateViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(progress.learnerName);
  const t = useUiStrings();

  const completed = isCourseCompleted(progress);
  const avgScore = getAverageExamScore(progress);
  const issuedDate = progress.certificateIssuedAt
    ? new Date(progress.certificateIssuedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(62, 62, canvas.width - 124, canvas.height - 124);

    ctx.fillStyle = '#1D4ED8';
    ctx.font = '600 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CREATE YOUR FUTURE (CYF) · ENGLISH FLUENCY ACADEMY', 800, 150);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('Certificate of Professional Fluency', 800, 240);

    ctx.fillStyle = '#475569';
    ctx.font = '28px sans-serif';
    ctx.fillText('This credential certifies that', 800, 330);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'italic bold 72px Georgia, serif';
    ctx.fillText(progress.learnerName, 800, 425);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(420, 455);
    ctx.lineTo(1180, 455);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '26px sans-serif';
    ctx.fillText(
      'has successfully completed the four-stage 400-lesson curriculum across Beginner,',
      800,
      530
    );
    ctx.fillText(
      'Intermediate, Expert, and Advanced Professional English, passing all mastery exams (70%+).',
      800,
      572
    );

    const boxY = 650;
    const boxW = 280;
    const startX = 190;
    LEVEL_LIST.forEach((lvl, idx) => {
      const x = startX + idx * 310;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x, boxY, boxW, 120);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, boxY, boxW, 120);

      ctx.fillStyle = '#64748B';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(lvl.shortLabel.toUpperCase(), x + boxW / 2, boxY + 42);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 38px monospace';
      ctx.fillText(`${progress.bestExamScores[lvl.id] ?? 0}%`, x + boxW / 2, boxY + 92);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Credential ID: ${progress.certificateId || 'CYF-VERIFIED'}`, 120, 960);
    ctx.fillText(`Average Exam Score: ${avgScore}%`, 120, 998);

    ctx.textAlign = 'right';
    ctx.fillText(`Issued: ${issuedDate}`, 1480, 960);
    ctx.fillText('Academic Board · Create Your Future', 1480, 998);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `CYF-Certificate-${progress.learnerName.replace(/\s+/g, '-')}.png`;
    link.href = url;
    link.click();
  };

  if (!completed) {
    return (
      <div className="mx-auto max-w-[960px] space-y-8 px-4 py-8 sm:px-6">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-slate-500">
            {t.certificate.lockedEyebrow}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
            {t.certificate.lockedTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {t.certificate.lockedDescPrefix}{' '}
            <strong className="font-mono tabular-nums text-slate-900">
              {PASS_THRESHOLD}%
            </strong>
            {t.certificate.lockedDescSuffix}
          </p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t.certificate.milestonesHeading(progress.passedExams.length)}
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {t.certificate.recipientLabel(progress.learnerName)}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {LEVEL_LIST.map((lvl) => {
              const locLevel = t.levels[lvl.id];
              const passed = progress.passedExams.includes(lvl.id);
              const unlocked = isLevelUnlocked(lvl.id, progress);
              const score = progress.bestExamScores[lvl.id];
              return (
                <div
                  key={lvl.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    {passed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : unlocked ? (
                      <Award className="h-5 w-5 text-blue-700" />
                    ) : (
                      <Lock className="h-5 w-5 text-slate-400" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {t.certificate.stagePrefix(lvl.order, locLevel.examTitle)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {passed
                          ? t.certificate.passedWith(score ?? 0)
                          : unlocked
                            ? typeof score === 'number'
                              ? t.certificate.bestScoreRequires(score, PASS_THRESHOLD)
                              : t.certificate.availableRequires(PASS_THRESHOLD)
                            : t.certificate.lockedPriorGate}
                      </p>
                    </div>
                  </div>

                  {unlocked && !passed && (
                    <button
                      type="button"
                      onClick={() => onStartExam(lvl.id)}
                      className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      {t.certificate.takeExamBtn(locLevel.shortLabel)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] space-y-6 px-4 py-8 sm:px-6">
      {/* Actions Bar (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            {t.certificate.readyEyebrow}
          </p>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            {t.certificate.readyTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameInput.trim()) onUpdateLearnerName(nameInput.trim());
                setEditingName(false);
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="cert-name-input" className="sr-only">
                {t.certificate.updateRecipientName}
              </label>
              <input
                id="cert-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {t.certificate.updateBtn}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(progress.learnerName);
                setEditingName(true);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.certificate.updateRecipientName}
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            {t.certificate.printPdf}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Download className="h-4 w-4" />
            {t.certificate.downloadPng}
          </button>
        </div>
      </div>

      {/* Official English Certificate Sheet */}
      <article
        data-testid="official-certificate"
        className="rounded-xl border-2 border-slate-800 bg-white p-4 sm:p-8"
      >
        <div className="border border-amber-700/60 px-6 py-10 text-center sm:px-12 sm:py-14">
          <p className="text-xs font-semibold tracking-[0.18em] text-blue-800 uppercase">
            Create Your Future (CYF) · English Fluency Academy
          </p>

          <h2 className="mt-4 font-display text-3xl font-semibold text-slate-900 sm:text-5xl">
            Certificate of Professional Fluency
          </h2>

          <p className="mt-6 text-sm text-slate-600">
            This official academic credential certifies that
          </p>

          <p className="mt-3 font-display text-3xl font-semibold italic text-slate-900 sm:text-4xl">
            {progress.learnerName}
          </p>
          <div className="mx-auto mt-3 h-px w-72 bg-slate-300" />

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-700">
            has successfully completed the four-tier English fluency pathway across{' '}
            <strong>Beginner</strong>, <strong>Intermediate</strong>,{' '}
            <strong>Expert</strong>, and <strong>Advanced Professional</strong> stages,
            demonstrating mastery of grammar, advanced vocabulary, and spoken clarity
            with passing scores of 70% or higher on every gate examination.
          </p>

          <div className="mx-auto mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {LEVEL_LIST.map((lvl) => (
              <div
                key={lvl.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {lvl.shortLabel}
                </p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                  {progress.bestExamScores[lvl.id] ?? 0}%
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t border-slate-200 pt-6 text-xs text-slate-600 sm:flex-row sm:text-left">
            <div className="space-y-1 font-mono tabular-nums">
              <p>
                <strong className="text-slate-900">Credential ID:</strong>{' '}
                {progress.certificateId}
              </p>
              <p>
                <strong className="text-slate-900">Overall Average:</strong> {avgScore}%
              </p>
            </div>

            <div className="flex flex-col items-center">
              <svg
                width="64"
                height="64"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="#B45309"
                  strokeWidth="2"
                  fill="#FFFBEB"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="22"
                  stroke="#1D4ED8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <text
                  x="32"
                  y="36"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="serif"
                >
                  CYF
                </text>
              </svg>
              <span className="mt-1 text-[11px] font-semibold text-amber-800">
                Verified Fluency Seal
              </span>
            </div>

            <div className="space-y-1 sm:text-right">
              <p>
                <strong className="text-slate-900">Date Issued:</strong> {issuedDate}
              </p>
              <p>Academic Board · Create Your Future</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
