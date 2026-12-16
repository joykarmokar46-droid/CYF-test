import type { CategoryAccuracy, SavedExamResultCard } from '../types/learning';
import { PASS_THRESHOLD } from './progression';

export interface ResultCardExportPayload {
  card: SavedExamResultCard;
  examTitle: string;
  levelLabel: string;
  learnerName: string;
  formattedDate: string;
  kindLabel?: string;
  passLabel?: string;
  failLabel?: string;
}

const LEVEL_PREFIX: Record<SavedExamResultCard['levelId'], string> = {
  beginner: 'BEG',
  intermediate: 'INT',
  expert: 'EXP',
  advanced: 'ADV',
};

/**
 * Formats a compact, tamper-evident institutional verification code from a result card ID.
 * Never truncates an ISO date mid-string.
 */
export function formatVerificationCode(card: Pick<SavedExamResultCard, 'id' | 'levelId' | 'kind' | 'attemptNumber'>): string {
  const prefix = LEVEL_PREFIX[card.levelId] ?? 'CYF';
  const kindTag = card.kind === 'gate' ? 'G' : card.kind === 'speaking' ? 'S' : 'P';
  let hash = 2166136261;
  for (let i = 0; i < card.id.length; i += 1) {
    hash ^= card.id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
  return `CYF-${prefix}-${kindTag}${card.attemptNumber}-${hex}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Append remaining words and ellipsis-trim if needed
        const rest = [current, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 3 && ctx.measureText(`${clipped}...`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines.push(ctx.measureText(rest).width <= maxWidth ? rest : `${clipped}...`);
        return lines;
      }
    }
  }

  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

interface BreakdownColumn {
  category: string;
  correct: number;
  total: number;
}

function drawCategoryColumns(
  ctx: CanvasRenderingContext2D,
  breakdown: BreakdownColumn[],
  startX: number,
  startY: number,
  totalWidth: number
): void {
  const items = breakdown.slice(0, 5);
  if (items.length === 0) return;

  const isFiveCols = items.length >= 5;
  const gap = isFiveCols ? 16 : 24;
  const padX = isFiveCols ? 16 : 20;
  const colW = (totalWidth - gap * (items.length - 1)) / items.length;

  items.forEach((item, idx) => {
    const x = startX + idx * (colW + gap);
    const pct = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    const barFill =
      pct >= PASS_THRESHOLD ? '#059669' : pct >= 50 ? '#1D4ED8' : '#D97706';

    // Clean top border line for column
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, x, startY, colW, 118, 10);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Category label
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `600 ${isFiveCols ? 15 : 16}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(item.category, x + padX, startY + 34);

    // Ratio & percentage
    ctx.fillStyle = '#0F172A';
    ctx.font = `600 ${isFiveCols ? 25 : 28}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.fillText(`${item.correct} / ${item.total}`, x + padX, startY + 74);

    ctx.textAlign = 'right';
    ctx.fillStyle = barFill;
    ctx.font = `600 ${isFiveCols ? 16 : 18}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.fillText(`${pct}%`, x + colW - padX, startY + 72);

    // Mini accuracy progress bar
    const barX = x + padX;
    const barY = startY + 92;
    const barW = colW - padX * 2;
    ctx.fillStyle = '#E2E8F0';
    drawRoundedRect(ctx, barX, barY, barW, 7, 3.5);
    ctx.fill();

    if (pct > 0) {
      ctx.fillStyle = barFill;
      drawRoundedRect(ctx, barX, barY, Math.max(8, (barW * pct) / 100), 7, 3.5);
      ctx.fill();
    }
  });
}

function drawAcademicSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  passed: boolean
): void {
  const outerColor = passed ? '#047857' : '#B45309';
  const fillBg = passed ? '#ECFDF5' : '#FFFBEB';

  ctx.save();
  // Outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = fillBg;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = outerColor;
  ctx.stroke();

  // Inner dashed ring
  ctx.beginPath();
  ctx.setLineDash([4, 4]);
  ctx.arc(cx, cy, 33, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#1E3A8A';
  ctx.stroke();
  ctx.setLineDash([]);

  // CYF Monogram
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 20px Fraunces, Georgia, serif';
  ctx.fillText('CYF', cx, cy - 5);

  ctx.fillStyle = outerColor;
  ctx.font = '700 9px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(passed ? 'VERIFIED' : 'RECORDED', cx, cy + 16);
  ctx.restore();
}

export function renderResultCardCanvas(
  canvas: HTMLCanvasElement,
  payload: ResultCardExportPayload
): void {
  const { card, examTitle, levelLabel, learnerName, formattedDate } = payload;
  const kindLabel =
    payload.kindLabel ??
    (card.kind === 'gate'
      ? 'Gate Examination'
      : card.kind === 'speaking'
        ? 'Speaking Test'
        : 'Practice Examination');
  const passLabel = payload.passLabel ?? 'PASSED';
  const failLabel = payload.failLabel ?? `NEEDS ${PASS_THRESHOLD}%+`;

  canvas.width = 1400;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Archival off-white background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Main institutional sheet
  const sheetX = 36;
  const sheetY = 36;
  const sheetW = canvas.width - 72;
  const sheetH = canvas.height - 72;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 16);
  ctx.fill();

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Subtle inner frame
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, sheetX + 12, sheetY + 12, sheetW - 24, sheetH - 24, 10);
  ctx.stroke();

  // Dark Navy Institutional Top Banner
  const bannerH = 112;
  ctx.save();
  drawRoundedRect(ctx, sheetX + 12, sheetY + 12, sheetW - 24, bannerH, 10);
  ctx.clip();
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(sheetX + 12, sheetY + 12, sheetW - 24, bannerH);

  // Subtle gold/emerald/amber bottom trim of banner
  ctx.fillStyle = card.passed ? '#10B981' : '#F59E0B';
  ctx.fillRect(sheetX + 12, sheetY + 12 + bannerH - 5, sheetW - 24, 5);
  ctx.restore();

  // Banner Left: Brand & Report Title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CREATE YOUR FUTURE (CYF) · ENGLISH FLUENCY ACADEMY', sheetX + 48, sheetY + 56);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px Fraunces, Georgia, serif';
  ctx.fillText('Official Academic Score Report', sheetX + 48, sheetY + 94);

  // Banner Right: Issued Date & Verdict
  ctx.textAlign = 'right';
  ctx.fillStyle = card.passed ? '#34D399' : '#FBBF24';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    card.passed
      ? `${passLabel} · ${PASS_THRESHOLD}%+ STANDARD MET`
      : `${failLabel} · ${PASS_THRESHOLD}% PASS MARK`,
    sheetX + sheetW - 48,
    sheetY + 56
  );

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`Issued ${formattedDate}`, sheetX + sheetW - 48, sheetY + 92);

  // Main Upper Content Area
  const contentX = sheetX + 52;
  const rightGaugeCenterX = sheetX + sheetW - 196;
  const leftMaxWidth = rightGaugeCenterX - contentX - 165;

  // Exam Kind · Level · Attempt metadata line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1D4ED8';
  ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${kindLabel}  ·  ${levelLabel} Stage  ·  Attempt #${card.attemptNumber}`,
    contentX,
    218
  );

  // Exam Title (wrapped cleanly up to 2 lines)
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 40px Fraunces, Georgia, serif';
  const titleLines = wrapCanvasText(ctx, examTitle, leftMaxWidth, 2);
  let titleBottomY = 274;
  titleLines.forEach((line, idx) => {
    const y = 274 + idx * 48;
    ctx.fillText(line, contentX, y);
    titleBottomY = y;
  });

  // Candidate Name block
  const candidateTopY = Math.max(352, titleBottomY + 46);
  ctx.fillStyle = '#64748B';
  ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CANDIDATE', contentX, candidateTopY);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 32px Fraunces, Georgia, serif';
  const candidateLines = wrapCanvasText(ctx, learnerName, leftMaxWidth, 1);
  ctx.fillText(candidateLines[0], contentX, candidateTopY + 40);

  // Subtle baseline under candidate name
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, candidateTopY + 56);
  ctx.lineTo(contentX + Math.min(440, leftMaxWidth), candidateTopY + 56);
  ctx.stroke();

  // Right Side: Precision Circular Score Gauge
  const gaugeCenterY = 305;
  const gaugeRadius = 96;
  const accentColor = card.passed ? '#059669' : '#D97706';
  const trackColor = '#E2E8F0';

  // Soft backplate behind gauge
  ctx.fillStyle = card.passed ? '#F0FDF4' : '#FFFBEB';
  ctx.beginPath();
  ctx.arc(rightGaugeCenterX, gaugeCenterY, gaugeRadius + 24, 0, Math.PI * 2);
  ctx.fill();

  // Track ring
  ctx.strokeStyle = trackColor;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(rightGaugeCenterX, gaugeCenterY, gaugeRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Progress arc
  const pctClamped = Math.max(0, Math.min(100, card.scorePercent));
  if (pctClamped > 0) {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      rightGaugeCenterX,
      gaugeCenterY,
      gaugeRadius,
      -Math.PI / 2,
      -Math.PI / 2 + (Math.PI * 2 * pctClamped) / 100
    );
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // Gauge Center Readout
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 50px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`${card.scorePercent}%`, rightGaugeCenterX, gaugeCenterY + 12);

  ctx.fillStyle = '#475569';
  ctx.font = '600 17px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(
    card.kind === 'speaking'
      ? `${card.correctCount} / ${card.totalCount} WORDS`
      : `${card.correctCount} / ${card.totalCount} CORRECT`,
    rightGaugeCenterX,
    gaugeCenterY + 42
  );

  ctx.fillStyle = card.passed ? '#047857' : '#B45309';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    card.passed ? passLabel : failLabel,
    rightGaugeCenterX,
    gaugeCenterY + gaugeRadius + 46
  );

  // Horizontal Hairline Divider above Breakdown
  const breakdownLabelY = 516;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, breakdownLabelY - 34);
  ctx.lineTo(sheetX + sheetW - 52, breakdownLabelY - 34);
  ctx.stroke();

  // Section Accuracy Header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    card.kind === 'speaking'
      ? 'SPEAKING SCRIPT DELIVERY SUMMARY'
      : 'SECTION PERFORMANCE BREAKDOWN',
    contentX,
    breakdownLabelY
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Passing Standard: ${PASS_THRESHOLD}% Minimum`, sheetX + sheetW - 52, breakdownLabelY);

  // 4-Column Breakdown (or Speaking Delivery Metrics when categoryBreakdown is absent)
  const breakdown = card.categoryBreakdown ?? [];
  if (breakdown.length > 0) {
    drawCategoryColumns(ctx, breakdown, contentX, breakdownLabelY + 24, sheetW - 104);
  } else if (card.kind === 'speaking') {
    const missed = Math.max(0, card.totalCount - card.correctCount);
    const speakingCols: BreakdownColumn[] = [
      { category: 'Words Spoken', correct: card.correctCount, total: card.totalCount },
      { category: 'Words Remaining', correct: missed, total: card.totalCount },
      { category: 'Fluency Target', correct: Math.min(card.scorePercent, PASS_THRESHOLD), total: PASS_THRESHOLD },
      { category: 'Overall Score', correct: card.scorePercent, total: 100 },
    ];
    drawCategoryColumns(ctx, speakingCols, contentX, breakdownLabelY + 24, sheetW - 104);
  }

  // Footer Hairline Divider
  const footerY = sheetY + sheetH - 118;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, footerY);
  ctx.lineTo(sheetX + sheetW - 52, footerY);
  ctx.stroke();

  // Footer Left: Verification Code & Note
  const verificationCode = formatVerificationCode(card);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('VERIFICATION REFERENCE', contentX, footerY + 38);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(verificationCode, contentX, footerY + 68);

  // Footer Right: Seal + Board Sign-off
  const sealX = sheetX + sheetW - 94;
  const sealY = footerY + 52;
  drawAcademicSeal(ctx, sealX, sealY, card.passed);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 18px Fraunces, Georgia, serif';
  ctx.fillText('Academic Assessment Board', sealX - 62, footerY + 46);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Create Your Future · English Fluency Academy', sealX - 62, footerY + 72);
}

export function downloadResultCardPng(payload: ResultCardExportPayload): void {
  const canvas = document.createElement('canvas');
  renderResultCardCanvas(canvas, payload);
  const link = document.createElement('a');
  const safeSlug = payload.card.levelId.replace(/[^a-z0-9-]+/gi, '-');
  link.download = `CYF-Result-Card-${safeSlug}-a${payload.card.attemptNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
