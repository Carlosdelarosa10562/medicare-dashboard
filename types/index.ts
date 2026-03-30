// ─────────────────────────────────────────────────────────────────────────────
// Core domain types
// ─────────────────────────────────────────────────────────────────────────────

export interface DailyEntry {
  id?: string;
  date: string;                    // YYYY-MM-DD
  call_time_minutes: number;
  ready_time_minutes: number;
  calls_taken: number;
  callbacks_made: number;
  medicare_presentations: number;
  ancillary_presentations: number;
  medicare_sales: number;
  ancillary_sales: number;
  total_ancillary_premium: number;
  stayed_on_script: number;        // 1–10
  handled_objections: number;      // 1–10
  energy_level: number;            // 1–10
  stayed_focused: number;          // 1–10
  created_at?: string;
  updated_at?: string;
}

export interface ScoreItem {
  label: string;
  points: number;
  maxPoints: number;
  pct: number;                     // 0–1
}

export interface ScoreBreakdown {
  total: number;
  items: ScoreItem[];
}

export interface DayScores {
  effort: ScoreBreakdown;
  performance: ScoreBreakdown;
  combined: number;
}

export interface ScoreLabel {
  label: string;
  color: string;
}

export interface UserSettings {
  id?: string;
  effectuation_rate: number;
  monthly_salary: number;
}

export interface CompSummary {
  // Today
  todaySpiff: number;
  // Month-to-date
  mtdMedicareSales: number;
  mtdAncillaryPremium: number;
  mtdSpiff: number;
  // Calendar context
  enteredWorkdays: number;
  totalWorkdaysInMonth: number;
  // Projections (safe to show only when enteredWorkdays > 0)
  projectedMedicareSales: number;
  effectivePolicies: number;
  effectuationRate: number;
  commissionTierRate: number;
  projectedMedicareCommission: number;
  projectedAncillaryPremium: number;
  projectedSpiff: number;
  projectedSalary: number;
  projectedTotalComp: number;
}

// Blank entry template for the form
export const BLANK_ENTRY: Omit<DailyEntry, 'date'> = {
  call_time_minutes: 0,
  ready_time_minutes: 0,
  calls_taken: 0,
  callbacks_made: 0,
  medicare_presentations: 0,
  ancillary_presentations: 0,
  medicare_sales: 0,
  ancillary_sales: 0,
  total_ancillary_premium: 0,
  stayed_on_script: 5,
  handled_objections: 5,
  energy_level: 5,
  stayed_focused: 5,
};
