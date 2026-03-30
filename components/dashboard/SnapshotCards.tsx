import { DailyEntry } from '@/types';
import { minutesToDisplay, formatPct } from '@/lib/utils';

interface SnapshotCardsProps {
  entry: DailyEntry;
}

export function SnapshotCards({ entry }: SnapshotCardsProps) {
  const totalWorkMinutes = entry.call_time_minutes + entry.ready_time_minutes;
  const closeRate = entry.calls_taken > 0
    ? (entry.medicare_sales + entry.ancillary_sales) / entry.calls_taken
    : 0;

  const stats = [
    { label: 'Work Time',      value: minutesToDisplay(totalWorkMinutes) },
    { label: 'Calls Taken',    value: String(entry.calls_taken) },
    { label: 'Medicare Sales', value: String(entry.medicare_sales) },
    { label: 'Close Rate',     value: formatPct(closeRate) },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-4"
        >
          <p className="text-2xl font-black text-white tabular-nums">{value}</p>
          <p className="mt-1 text-xs text-gray-500">{label}</p>
        </div>
      ))}
    </div>
  );
}
