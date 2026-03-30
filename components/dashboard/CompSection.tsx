'use client';

import { useState } from 'react';
import { CompSummary } from '@/types';
import { formatCurrency, floorNum } from '@/lib/utils';

interface CompSectionProps {
  comp: CompSummary;
}

export function CompSection({ comp }: CompSectionProps) {
  const [open, setOpen] = useState(false);
  const hasData = comp.enteredWorkdays > 0;

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden">
      {/* Header — always visible */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between px-4 py-4 active:bg-[#1e1e1e]"
      >
        <div className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-0.5">
            Compensation
          </p>
          <p className="text-xl font-black text-white tabular-nums">
            {hasData ? formatCurrency(comp.projectedTotalComp) : '—'}
          </p>
          {hasData && (
            <p className="text-xs text-gray-500">projected this month</p>
          )}
        </div>
        <span className="text-gray-400 text-xl">{open ? '▴' : '▾'}</span>
      </button>

      {/* Expanded panel */}
      {open && (
        <div className="border-t border-[#2a2a2a] px-4 py-4 space-y-5">

          {!hasData && (
            <p className="text-sm text-gray-500 text-center py-2">
              Log at least one day to see projections.
            </p>
          )}

          {hasData && (
            <>
              {/* Medicare Pipeline */}
              <Section title="Medicare Pipeline">
                <Row label="MTD Sales"          value={String(comp.mtdMedicareSales)} />
                <Row label="Avg per Workday"     value={`${(comp.mtdMedicareSales / comp.enteredWorkdays).toFixed(1)}`} />
                <Row label="Projected Sales"     value={String(comp.projectedMedicareSales)} highlight />
                <Row label="Effectuation Rate"   value={`${Math.round(comp.effectuationRate * 100)}%`} />
                <Row label="Projected Effective" value={String(comp.effectivePolicies)} highlight />
                <Row label="Commission Tier"
                     value={comp.effectivePolicies >= 30
                       ? `${comp.effectivePolicies}+ → $${comp.commissionTierRate}/ea`
                       : 'Below 30 (no payout)'} />
              </Section>

              {/* Medicare Commission */}
              <Section title="Medicare Commission">
                <Row label="Projected Commission" value={formatCurrency(comp.projectedMedicareCommission)} highlight />
              </Section>

              {/* SPIFF */}
              <Section title="SPIFF">
                <Row label="Today's SPIFF"    value={formatCurrency(comp.todaySpiff)} />
                <Row label="MTD SPIFF"        value={formatCurrency(comp.mtdSpiff)} />
                <Row label="Projected SPIFF"  value={formatCurrency(comp.projectedSpiff)} highlight />
              </Section>

              {/* Ancillary */}
              <Section title="Ancillary Premium">
                <Row label="MTD Premium"       value={formatCurrency(comp.mtdAncillaryPremium)} />
                <Row label="Projected Premium" value={formatCurrency(comp.projectedAncillaryPremium)} highlight />
              </Section>

              {/* Salary */}
              <Section title="Salary">
                <Row label="Monthly Salary (Fixed)" value={formatCurrency(comp.projectedSalary)} />
              </Section>

              {/* Total */}
              <div className="rounded-xl bg-[#1e1e1e] p-4 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-300">Projected Total Comp</span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    {formatCurrency(comp.projectedTotalComp)}
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-[#2a2a2a] space-y-1.5">
                  <MiniRow label="Salary"    value={formatCurrency(comp.projectedSalary)} />
                  <MiniRow label="SPIFF"     value={formatCurrency(comp.projectedSpiff)} />
                  <MiniRow label="Medicare"  value={formatCurrency(comp.projectedMedicareCommission)} />
                  <MiniRow label="Ancillary" value={formatCurrency(comp.projectedAncillaryPremium)} />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mb-2">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-400">{label}</span>
      <span className={`text-sm font-bold tabular-nums ${highlight ? 'text-white' : 'text-gray-300'}`}>
        {value}
      </span>
    </div>
  );
}

function MiniRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs text-gray-400 tabular-nums">{value}</span>
    </div>
  );
}
