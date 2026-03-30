// ─────────────────────────────────────────────────────────────────────────────
// CENTRAL CONFIG — edit benchmarks, tiers, labels, and comp assumptions here.
// No logic lives in this file — only values.
// ─────────────────────────────────────────────────────────────────────────────

export const APP_CONFIG = {

  // ── EFFORT SCORE (100 pts total) ──────────────────────────────────────────
  scoring: {
    effort: {
      workTime:   { maxPoints: 40, targetHours: 7 },
      callsTaken: { maxPoints: 10, target: 30 },
      callbacks:  { maxPoints: 15, target: 10 },
      quality:    { maxPoints: 35, maxPossible: 40 }, // 4 fields × 10 pts each
    },

    // ── PERFORMANCE SCORE (100 pts total) ──────────────────────────────────
    performance: {
      medicareSales:                   { maxPoints: 35, target: 5 },
      ancillarySales:                  { maxPoints: 10, target: 2 },
      medicarePresentationRate:        { maxPoints: 20, target: 0.40 }, // 40%
      ancillaryPresentationEfficiency: { maxPoints: 10, target: 0.60 }, // 60%
      closeRate:                       { maxPoints: 25, target: 0.15 }, // 15%
    },
  },

  // ── SCORE LABELS ──────────────────────────────────────────────────────────
  labels: [
    { min: 90, label: 'Elite',     color: '#22c55e' },
    { min: 80, label: 'Strong',    color: '#84cc16' },
    { min: 70, label: 'Solid',     color: '#eab308' },
    { min: 60, label: 'Weak',      color: '#f97316' },
    { min:  0, label: 'Off Track', color: '#ef4444' },
  ],

  // ── COMPENSATION ─────────────────────────────────────────────────────────
  compensation: {
    defaultMonthlySalary: 3000,
    defaultEffectuationRate: 0.65,

    // SPIFF: matched top-down (first match wins). Amount doubles if work ≥ 7h.
    spiffSchedule: [
      { minSales: 8, amount: 95 },
      { minSales: 7, amount: 70 },
      { minSales: 6, amount: 40 },
      { minSales: 5, amount: 30 },
      { minSales: 4, amount: 15 },
      { minSales: 0, amount:  0 },
    ],
    spiffDoubleAtHours: 7,

    // Medicare commission tiers: matched top-down (first match wins).
    // All effective policies paid at that tier rate. Below 30 = $0.
    medicareCommissionTiers: [
      { minEffective: 80, rate: 125 },
      { minEffective: 70, rate: 115 },
      { minEffective: 60, rate: 105 },
      { minEffective: 50, rate:  95 },
      { minEffective: 40, rate:  75 },
      { minEffective: 30, rate:  35 },
      { minEffective:  0, rate:   0 },
    ],
  },

} as const;

export type AppConfig = typeof APP_CONFIG;
