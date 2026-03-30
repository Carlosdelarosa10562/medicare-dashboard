import { APP_CONFIG } from '@/config/app.config';
import { DailyEntry, UserSettings, CompSummary } from '@/types';
import { floorNum, minutesToHours, getWorkdaysInMonth } from './utils';

// ─────────────────────────────────────────────────────────────────────────────
// SPIFF
// ─────────────────────────────────────────────────────────────────────────────

export function calculateDailySpiff(medicareSales: number, totalWorkMinutes: number): number {
  const cfg = APP_CONFIG.compensation;
  const workHours = minutesToHours(totalWorkMinutes);

  let baseAmount = 0;
  for (const tier of cfg.spiffSchedule) {
    if (medicareSales >= tier.minSales) {
      baseAmount = tier.amount;
      break;
    }
  }

  return workHours >= cfg.spiffDoubleAtHours ? baseAmount * 2 : baseAmount;
}

// ─────────────────────────────────────────────────────────────────────────────
// Medicare Commission
// ─────────────────────────────────────────────────────────────────────────────

export function getMedicareCommissionRate(effectivePolicies: number): number {
  const tiers = APP_CONFIG.compensation.medicareCommissionTiers;
  for (const tier of tiers) {
    if (effectivePolicies >= tier.minEffective) return tier.rate;
  }
  return 0;
}

export function calculateMedicareCommission(effectivePolicies: number): number {
  const rate = getMedicareCommissionRate(effectivePolicies);
  return floorNum(effectivePolicies * rate);
}

// ─────────────────────────────────────────────────────────────────────────────
// Full Compensation Summary
// ─────────────────────────────────────────────────────────────────────────────

export function buildCompensationSummary(
  entries: DailyEntry[],
  settings: UserSettings,
  todayEntry: DailyEntry | null,
  year: number,
  month: number, // 0-indexed
): CompSummary {
  const totalWorkdaysInMonth = getWorkdaysInMonth(year, month);
  const enteredWorkdays = entries.length;

  // MTD aggregates
  const mtdMedicareSales = entries.reduce((s, e) => s + e.medicare_sales, 0);
  const mtdAncillaryPremium = entries.reduce((s, e) => s + e.total_ancillary_premium, 0);
  const mtdSpiff = entries.reduce((s, e) => {
    const workMins = e.call_time_minutes + e.ready_time_minutes;
    return s + calculateDailySpiff(e.medicare_sales, workMins);
  }, 0);

  // Today's SPIFF
  const todaySpiff = todayEntry
    ? calculateDailySpiff(
        todayEntry.medicare_sales,
        todayEntry.call_time_minutes + todayEntry.ready_time_minutes,
      )
    : 0;

  // Projections (only meaningful with at least 1 entered workday)
  let projectedMedicareSales = 0;
  let effectivePolicies = 0;
  let commissionTierRate = 0;
  let projectedMedicareCommission = 0;
  let projectedAncillaryPremium = 0;
  let projectedSpiff = 0;

  if (enteredWorkdays > 0) {
    projectedMedicareSales = floorNum(
      (mtdMedicareSales / enteredWorkdays) * totalWorkdaysInMonth,
    );
    effectivePolicies = floorNum(projectedMedicareSales * settings.effectuation_rate);
    commissionTierRate = getMedicareCommissionRate(effectivePolicies);
    projectedMedicareCommission = calculateMedicareCommission(effectivePolicies);
    projectedAncillaryPremium = (mtdAncillaryPremium / enteredWorkdays) * totalWorkdaysInMonth;
    projectedSpiff = (mtdSpiff / enteredWorkdays) * totalWorkdaysInMonth;
  }

  const projectedSalary = settings.monthly_salary;
  const projectedTotalComp =
    projectedSalary + projectedSpiff + projectedMedicareCommission + projectedAncillaryPremium;

  return {
    todaySpiff,
    mtdMedicareSales,
    effectuationRate: settings.effectuation_rate,
    mtdAncillaryPremium,
    mtdSpiff,
    enteredWorkdays,
    totalWorkdaysInMonth,
    projectedMedicareSales,
    effectivePolicies,
    commissionTierRate,
    projectedMedicareCommission,
    projectedAncillaryPremium,
    projectedSpiff,
    projectedSalary,
    projectedTotalComp,
  };
}
