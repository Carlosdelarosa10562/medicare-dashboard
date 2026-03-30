import { APP_CONFIG } from '@/config/app.config';
import { DailyEntry, DayScores, ScoreBreakdown, ScoreItem, ScoreLabel } from '@/types';
import { minutesToHours } from './utils';

// ─────────────────────────────────────────────────────────────────────────────
// Effort Score — 100 pts total
// ─────────────────────────────────────────────────────────────────────────────

export function calculateEffortScore(entry: DailyEntry): ScoreBreakdown {
  const cfg = APP_CONFIG.scoring.effort;

  const totalWorkMinutes = entry.call_time_minutes + entry.ready_time_minutes;
  const totalWorkHours = minutesToHours(totalWorkMinutes);

  const workTimePoints = Math.min(totalWorkHours / cfg.workTime.targetHours, 1) * cfg.workTime.maxPoints;
  const callsTakenPoints = Math.min(entry.calls_taken / cfg.callsTaken.target, 1) * cfg.callsTaken.maxPoints;
  const callbacksPoints = Math.min(entry.callbacks_made / cfg.callbacks.target, 1) * cfg.callbacks.maxPoints;

  const qualitySum = entry.stayed_on_script + entry.handled_objections + entry.energy_level + entry.stayed_focused;
  const qualityPoints = (qualitySum / cfg.quality.maxPossible) * cfg.quality.maxPoints;

  const total = workTimePoints + callsTakenPoints + callbacksPoints + qualityPoints;

  const items: ScoreItem[] = [
    { label: 'Work Time',    points: workTimePoints,  maxPoints: cfg.workTime.maxPoints,   pct: Math.min(totalWorkHours / cfg.workTime.targetHours, 1) },
    { label: 'Calls Taken',  points: callsTakenPoints, maxPoints: cfg.callsTaken.maxPoints, pct: Math.min(entry.calls_taken / cfg.callsTaken.target, 1) },
    { label: 'Follow-ups',    points: callbacksPoints,  maxPoints: cfg.callbacks.maxPoints,  pct: Math.min(entry.callbacks_made / cfg.callbacks.target, 1) },
    { label: 'Quality',      points: qualityPoints,    maxPoints: cfg.quality.maxPoints,    pct: qualitySum / cfg.quality.maxPossible },
  ];

  return { total: Math.round(total), items };
}

// ─────────────────────────────────────────────────────────────────────────────
// Performance Score — 100 pts total
// ─────────────────────────────────────────────────────────────────────────────

export function calculatePerformanceScore(entry: DailyEntry): ScoreBreakdown {
  const cfg = APP_CONFIG.scoring.performance;

  const medicareSalesPoints = Math.min(entry.medicare_sales / cfg.medicareSales.target, 1) * cfg.medicareSales.maxPoints;
  const ancillarySalesPoints = Math.min(entry.ancillary_sales / cfg.ancillarySales.target, 1) * cfg.ancillarySales.maxPoints;

  const presRatio = entry.calls_taken > 0 ? entry.medicare_presentations / entry.calls_taken : 0;
  const presRatePoints = Math.min(presRatio / cfg.medicarePresentationRate.target, 1) * cfg.medicarePresentationRate.maxPoints;

  const ancEffRatio = entry.medicare_presentations > 0 ? entry.ancillary_presentations / entry.medicare_presentations : 0;
  const ancEffPoints = Math.min(ancEffRatio / cfg.ancillaryPresentationEfficiency.target, 1) * cfg.ancillaryPresentationEfficiency.maxPoints;

  const closeRatio = entry.calls_taken > 0 ? (entry.medicare_sales + entry.ancillary_sales) / entry.calls_taken : 0;
  const closeRatePoints = Math.min(closeRatio / cfg.closeRate.target, 1) * cfg.closeRate.maxPoints;

  const total = medicareSalesPoints + ancillarySalesPoints + presRatePoints + ancEffPoints + closeRatePoints;

  const items: ScoreItem[] = [
    { label: 'Medicare Sales',   points: medicareSalesPoints,  maxPoints: cfg.medicareSales.maxPoints,                   pct: Math.min(entry.medicare_sales / cfg.medicareSales.target, 1) },
    { label: 'Ancillary Sales',  points: ancillarySalesPoints, maxPoints: cfg.ancillarySales.maxPoints,                  pct: Math.min(entry.ancillary_sales / cfg.ancillarySales.target, 1) },
    { label: 'Pres Rate',        points: presRatePoints,       maxPoints: cfg.medicarePresentationRate.maxPoints,        pct: Math.min(presRatio / cfg.medicarePresentationRate.target, 1) },
    { label: 'Anc Efficiency',   points: ancEffPoints,         maxPoints: cfg.ancillaryPresentationEfficiency.maxPoints, pct: Math.min(ancEffRatio / cfg.ancillaryPresentationEfficiency.target, 1) },
    { label: 'Close Rate',       points: closeRatePoints,      maxPoints: cfg.closeRate.maxPoints,                       pct: Math.min(closeRatio / cfg.closeRate.target, 1) },
  ];

  return { total: Math.round(total), items };
}

// ─────────────────────────────────────────────────────────────────────────────
// Combined Score
// ─────────────────────────────────────────────────────────────────────────────

export function calculateCombinedScore(effortTotal: number, performanceTotal: number): number {
  return Math.round((effortTotal + performanceTotal) / 2);
}

export function calculateDayScores(entry: DailyEntry): DayScores {
  const effort = calculateEffortScore(entry);
  const performance = calculatePerformanceScore(entry);
  const combined = calculateCombinedScore(effort.total, performance.total);
  return { effort, performance, combined };
}

// ─────────────────────────────────────────────────────────────────────────────
// Score Label
// ─────────────────────────────────────────────────────────────────────────────

export function getScoreLabel(score: number): ScoreLabel {
  for (const tier of APP_CONFIG.labels) {
    if (score >= tier.min) return { label: tier.label, color: tier.color };
  }
  return { label: 'Off Track', color: '#ef4444' };
}
