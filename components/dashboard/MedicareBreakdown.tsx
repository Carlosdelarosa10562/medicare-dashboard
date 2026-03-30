'use client';

import { useState, useEffect } from 'react';
import { CompSummary, UserSettings } from '@/types';
import { formatCurrency, floorNum } from '@/lib/utils';
import { getMedicareCommissionRate } from '@/lib/compensation';

interface MedicareBreakdownProps {
  comp: CompSummary;
  settings: UserSettings;
  onEffectuationChange: (rate: number) => Promise<void>;
}

export function MedicareBreakdown({
  comp,
  settings,
  onEffectuationChange,
}: MedicareBreakdownProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [rateInput, setRateInput] = useState(String(Math.round(settings.effectuation_rate * 100)));
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasData = comp.enteredWorkdays > 0;
  const currentRate = Math.round(comp.effectuationRate * 100);
  const hasChanges = rateInput !== String(currentRate);

  // Sync input when settings prop changes (e.g., after save from another source)
  useEffect(() => {
    setRateInput(String(Math.round(settings.effectuation_rate * 100)));
    setValidationError(null);
  }, [settings.effectuation_rate]);

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or digits only
    if (value === '' || /^\d+$/.test(value)) {
      setRateInput(value);
      setValidationError(null);
    }
  };

  const handleRateBlur = () => {
    if (rateInput === '') {
      setValidationError('Please enter a value');
      return;
    }
    const num = parseInt(rateInput, 10);
    if (num < 0 || num > 100) {
      setValidationError('Must be between 0 and 100');
      return;
    }
    setValidationError(null);
  };

  const handleRateSave = async () => {
    if (rateInput === '') {
      setValidationError('Please enter a value');
      return;
    }
    const num = parseInt(rateInput, 10);
    if (num < 0 || num > 100) {
      setValidationError('Must be between 0 and 100');
      return;
    }

    setIsSaving(true);
    setValidationError(null);
    try {
      await onEffectuationChange(num / 100);
    } catch (e) {
      setValidationError('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden">
      {/* Header — expandable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-4 active:bg-[#1e1e1e] transition-colors"
      >
        <div className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-0.5">
            Medicare Commission
          </p>
          <p className="text-2xl font-black text-white tabular-nums">
            {hasData ? formatCurrency(comp.projectedMedicareCommission) : '—'}
          </p>
          {hasData && (
            <p className="text-xs text-gray-500">projected for {comp.totalWorkdaysInMonth} workdays</p>
          )}
        </div>
        <span className="text-gray-400 text-xl transition-transform" style={{
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>
          ▴
        </span>
      </button>

      {/* Expanded breakdown */}
      {isExpanded && (
        <div className="border-t border-[#2a2a2a] px-4 py-5 space-y-5">
          {!hasData ? (
            <p className="text-sm text-gray-500 text-center py-4">
              Log at least one day to see projections.
            </p>
          ) : (
            <>
              {/* Formula breakdown */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
                  Projected Calculation
                </p>

                <FormulaRow
                  label="MTD Medicare Sales"
                  value={String(Math.round(comp.mtdMedicareSales))}
                  detail="cumulative through today"
                />

                <FormulaRow
                  label="Avg Per Day"
                  value={`${(comp.mtdMedicareSales / comp.enteredWorkdays).toFixed(1)}`}
                  detail={`${Math.round(comp.mtdMedicareSales)} ÷ ${comp.enteredWorkdays} days`}
                />

                <FormulaRow
                  label="Workdays This Month"
                  value={String(comp.totalWorkdaysInMonth)}
                  detail="total business days"
                />

                <FormulaRow
                  label="Projected Sales"
                  value={String(Math.round(comp.projectedMedicareSales))}
                  detail={`${(comp.mtdMedicareSales / comp.enteredWorkdays).toFixed(1)} × ${comp.totalWorkdaysInMonth}`}
                  highlight
                />
              </div>

              {/* Effectuation rate adjustable */}
              <div className="rounded-lg bg-[#1e1e1e] p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mb-3">
                  Effectuation Rate
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={rateInput}
                      onChange={handleRateChange}
                      onBlur={handleRateBlur}
                      disabled={isSaving}
                      placeholder="0"
                      className="flex-1 rounded-lg bg-[#141414] border border-[#2a2a2a] px-3 py-2 text-white font-semibold text-center tabular-nums focus:outline-none focus:border-blue-500 disabled:opacity-50"
                    />
                    <span className="text-white font-bold">%</span>
                  </div>
                  {hasChanges && (
                    <button
                      onClick={handleRateSave}
                      disabled={isSaving}
                      className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold active:bg-blue-700 disabled:opacity-50"
                    >
                      {isSaving ? 'Saving…' : 'Save'}
                    </button>
                  )}
                </div>
                {validationError && (
                  <p className="text-xs text-red-400 mt-2">{validationError}</p>
                )}
              </div>

              {/* Effective policies and tier */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
                  Commission Calculation
                </p>

                <FormulaRow
                  label="Projected Effective Policies"
                  value={String(Math.round(comp.effectivePolicies))}
                  detail={`${Math.round(comp.projectedMedicareSales)} × ${Math.round(comp.effectuationRate * 100)}%`}
                  highlight
                />

                <TierRow
                  label="Commission Tier"
                  policies={comp.effectivePolicies}
                  rate={comp.commissionTierRate}
                />

                <FormulaRow
                  label="Projected Commission"
                  value={formatCurrency(comp.projectedMedicareCommission)}
                  detail={`${Math.round(comp.effectivePolicies)} × $${comp.commissionTierRate}/ea`}
                  highlight
                />
              </div>

              {/* Info text */}
              <div className="rounded-lg bg-blue-900/20 px-3 py-2 border border-blue-900/40">
                <p className="text-xs text-blue-300">
                  Adjust the effectuation rate above to see how it impacts your projected commission.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function FormulaRow({
  label,
  value,
  detail,
  highlight = false,
}: {
  label: string;
  value: string;
  detail?: string;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-lg p-3 ${highlight ? 'bg-blue-900/20 border border-blue-900/40' : 'bg-[#141414] border border-[#2a2a2a]'}`}>
      <div className="flex justify-between items-start">
        <span className="text-sm text-gray-300">{label}</span>
        <span className={`text-base font-bold tabular-nums ${highlight ? 'text-blue-300' : 'text-white'}`}>
          {value}
        </span>
      </div>
      {detail && <p className="text-xs text-gray-500 mt-1">{detail}</p>}
    </div>
  );
}

function TierRow({
  label,
  policies,
  rate,
}: {
  label: string;
  policies: number;
  rate: number;
}) {
  const tierLabel = 
    policies >= 40 ? `40+ policies`
    : policies >= 30 ? `30+ policies`
    : policies >= 20 ? `20+ policies`
    : `Below 30 (no commission)`;
  
  const detail = rate > 0
    ? `${Math.round(policies)} policies → $${rate}/ea`
    : 'Reach 30+ effective policies to begin earning';

  return (
    <div className="rounded-lg p-3 bg-[#141414] border border-[#2a2a2a]">
      <div className="flex justify-between items-start">
        <span className="text-sm text-gray-300">{label}</span>
        <span className="text-base font-bold text-white tabular-nums">
          {tierLabel}
        </span>
      </div>
      <p className="text-xs text-gray-500 mt-1">{detail}</p>
    </div>
  );
}
