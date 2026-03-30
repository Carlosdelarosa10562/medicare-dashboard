import { DailyEntry, DayScores, UserSettings } from '@/types';
import { calculateDailySpiff } from './compensation';
import { getWorkdaysInMonth, parseLocalDate } from './utils';

export interface DailyEarningsBreakdown {
  salary: number;
  spiff: number;
  ancillary: number;
  total: number;
}

/**
 * Calculate daily salary portion based on monthly salary and weekdays in month.
 * Example: $3000 / 22 weekdays = ~$136.36 per day
 */
export function calculateDailySalary(monthlyRate: number, date: string): number {
  const d = parseLocalDate(date);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0-indexed
  const weekdaysInMonth = getWorkdaysInMonth(year, month);
  
  if (weekdaysInMonth <= 0) return 0;
  return monthlyRate / weekdaysInMonth;
}

/**
 * Get detailed daily earnings breakdown.
 * Includes: daily salary, SPIFF, ancillary premium.
 * Does NOT include Medicare commission tier bonus (for monthly/projection only).
 */
export function calculateDailyEarningsBreakdown(
  entry: DailyEntry,
  settings: UserSettings,
): DailyEarningsBreakdown {
  const workMinutes = entry.call_time_minutes + entry.ready_time_minutes;

  // Daily salary
  const salary = calculateDailySalary(settings.monthly_salary, entry.date);

  // SPIFF bonus
  const spiff = calculateDailySpiff(entry.medicare_sales, workMinutes);

  // Direct ancillary premium
  const ancillary = entry.total_ancillary_premium;

  // Total daily earned
  const total = salary + spiff + ancillary;

  return { salary, spiff, ancillary, total };
}

/**
 * Legacy function for backward compatibility.
 * Returns total daily earnings.
 */
export function calculateDailyEarnings(
  entry: DailyEntry,
  settings: UserSettings,
): number {
  const breakdown = calculateDailyEarningsBreakdown(entry, settings);
  return breakdown.total;
}

/**
 * Generate a brief score summary (2–3 words).
 * Examples:
 * - "Strong effort, low conversions"
 * - "Balanced strong day"
 * - "High performance, low activity"
 */
export function generateScoreSummary(scores: DayScores): string {
  const { effort, performance, combined } = scores;

  // Find main strengths and weaknesses
  const effortStrong = effort.total >= 75;
  const perfStrong = performance.total >= 75;
  const bothStrong = effortStrong && perfStrong;

  // Combined descriptions
  if (bothStrong && combined >= 85) {
    return 'Balanced strong day';
  }
  if (bothStrong) {
    return 'Balanced performance';
  }
  if (effortStrong && !perfStrong) {
    return 'Strong effort, low conversions';
  }
  if (perfStrong && !effortStrong) {
    return 'High performance, low activity';
  }
  if (combined >= 70) {
    return 'Solid mixed results';
  }
  if (combined >= 60) {
    return 'Needs improvement';
  }
  return 'Off track today';
}
