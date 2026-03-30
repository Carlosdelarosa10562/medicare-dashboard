'use client';

import { useState } from 'react';
import { DailyEntry } from '@/types';
import { minutesToDisplay, minutesToHHMM, formatPct, formatCurrency } from '@/lib/utils';

interface RawInputsProps {
  entry: DailyEntry;
}

export function RawInputs({ entry }: RawInputsProps) {
  const [open, setOpen] = useState(false);

  const presRate = entry.calls_taken > 0
    ? entry.medicare_presentations / entry.calls_taken
    : 0;
  const closeRate = entry.calls_taken > 0
    ? (entry.medicare_sales + entry.ancillary_sales) / entry.calls_taken
    : 0;

  const rows = [
    { label: 'Call Time',      value: minutesToHHMM(entry.call_time_minutes) },
    { label: 'Ready Time',     value: minutesToHHMM(entry.ready_time_minutes) },
    { label: 'Total Work',     value: minutesToDisplay(entry.call_time_minutes + entry.ready_time_minutes) },
    { label: 'Calls Taken',    value: String(entry.calls_taken) },
    { label: 'Callbacks Made', value: String(entry.callbacks_made) },
    { label: 'Medicare Pres',  value: String(entry.medicare_presentations) },
    { label: 'Ancillary Pres', value: String(entry.ancillary_presentations) },
    { label: 'Medicare Sales', value: String(entry.medicare_sales) },
    { label: 'Ancillary Sales',value: String(entry.ancillary_sales) },
    { label: 'Anc Premium',    value: formatCurrency(entry.total_ancillary_premium) },
    { label: 'Pres Rate',      value: formatPct(presRate) },
    { label: 'Close Rate',     value: formatPct(closeRate) },
    { label: 'Script',         value: `${entry.stayed_on_script}/10` },
    { label: 'Objections',     value: `${entry.handled_objections}/10` },
    { label: 'Energy',         value: `${entry.energy_level}/10` },
    { label: 'Focus',          value: `${entry.stayed_focused}/10` },
  ];

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between px-4 py-3 active:bg-[#1e1e1e]"
      >
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">
          Raw Inputs
        </span>
        <span className="text-gray-400">{open ? '▴' : '▾'}</span>
      </button>

      {open && (
        <div className="border-t border-[#2a2a2a] px-4 py-3 space-y-2">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <span className="text-sm text-gray-500">{label}</span>
              <span className="text-sm font-semibold text-gray-300 tabular-nums">{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
