'use client';

import { useState } from 'react';
import { DailyEntry, UserSettings } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { buildCompensationSummary } from '@/lib/compensation';
import { calculateDailyEarningsBreakdown } from '@/lib/earnings';
import { todayString } from '@/lib/utils';
import { MedicareBreakdown } from './MedicareBreakdown';

interface CompensationSummaryProps {
  entries: DailyEntry[];
  settings: UserSettings | null;
  year: number;
  month: number; // 0-indexed
  onSettingsUpdate?: (update: Partial<UserSettings>) => Promise<void>;
}

export function CompensationSummary({
  entries,
  settings,
  year,
  month,
  onSettingsUpdate,
}: CompensationSummaryProps) {
  if (!settings) return null;

  const todayDate = todayString();
  const today = entries.find(e => e.date === todayDate);

  // Calculate today's earned
  let todayEarned = 0;
  if (today) {
    const daily = calculateDailyEarningsBreakdown(today, settings);
    todayEarned = daily.total;
  }

  // Calculate MTD earned (sum of all daily earnings)
  let mtdEarned = 0;
  for (const entry of entries) {
    const daily = calculateDailyEarningsBreakdown(entry, settings);
    mtdEarned += daily.total;
  }

  // Get full compensation summary
  const comp = buildCompensationSummary(entries, settings, today || null, year, month);

  // Projected monthly ("total earned" portion = salary + SPIFF + ancillary, not including commission)
  const projectedEarnedPortion =
    comp.projectedSalary + comp.projectedSpiff + comp.projectedAncillaryPremium;

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-5">
      {/* Main Metrics Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {/* Today's Earned */}
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Today</p>
          <p className="text-lg font-bold text-white tabular-nums">
            {formatCurrency(todayEarned)}
          </p>
        </div>

        {/* MTD Earned */}
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">MTD</p>
          <p className="text-lg font-bold text-white tabular-nums">
            {formatCurrency(mtdEarned)}
          </p>
        </div>

        {/* Projected Total */}
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Projected</p>
          <p className="text-lg font-bold text-blue-400 tabular-nums">
            {formatCurrency(comp.projectedTotalComp)}
          </p>
        </div>
      </div>

      {/* Breakdown */}
      <div className="border-t border-[#2a2a2a] pt-5 space-y-4">
        {/* Interactive Medicare Breakdown */}
        <MedicareBreakdown
          comp={comp}
          settings={settings}
          onEffectuationChange={async (rate) => {
            if (onSettingsUpdate) {
              await onSettingsUpdate({ effectuation_rate: rate });
            }
          }}
        />

        {/* Other breakdown items */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mb-3">
            Other Compensation
          </p>
          <div className="grid grid-cols-2 gap-3">
            <BreakdownItem
              label="Salary"
              value={formatCurrency(comp.projectedSalary)}
            />
            <BreakdownItem
              label="SPIFF"
              value={formatCurrency(comp.projectedSpiff)}
            />
            <BreakdownItem
              label="Ancillary"
              value={formatCurrency(comp.projectedAncillaryPremium)}
            />
            <BreakdownItem
              label="Total Earned"
              value={formatCurrency(
                comp.projectedSalary + comp.projectedSpiff + comp.projectedAncillaryPremium
              )}
            />
          </div>
        </div>
      </div>

      {/* Helper text */}
      {entries.length === 0 && (
        <p className="text-xs text-gray-500 text-center mt-4">
          Log entries to see projections
        </p>
      )}
    </div>
  );
}

function BreakdownItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#1e1e1e] px-3 py-2">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-bold text-gray-200 tabular-nums mt-0.5">{value}</p>
    </div>
  );
}
