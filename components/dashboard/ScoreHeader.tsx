import { getScoreLabel } from '@/lib/scoring';
import { formatDayLabel } from '@/lib/utils';
import { DailyEarningsBreakdown } from '@/lib/earnings';

interface ScoreHeaderProps {
  date: string;
  combined: number;
  effort: number;
  performance: number;
  summary?: string;
  earnings?: DailyEarningsBreakdown;
}

export function ScoreHeader({ date, combined, effort, performance, summary, earnings }: ScoreHeaderProps) {
  const { label, color } = getScoreLabel(combined);

  return (
    <div className="flex flex-col items-center py-10 text-center">
      <p className="mb-6 text-xs text-gray-500 uppercase tracking-widest">
        {formatDayLabel(date)}
      </p>

      {/* Big scoreboard display */}
      <div className="mb-6">
        <span className="text-[120px] font-black leading-none text-white tabular-nums">
          {combined}
        </span>
      </div>

      {/* Label and summary */}
      <div className="mb-3">
        <span
          className="inline-block mb-2 text-lg font-bold tracking-wider uppercase px-4 py-1 rounded-lg"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {label}
        </span>
        {summary && (
          <p className="mt-2 text-sm text-gray-400">{summary}</p>
        )}
      </div>

      {/* Sub-scores */}
      <div className="flex gap-8 text-sm mb-6">
        <div className="text-center">
          <span className="block text-2xl font-black text-gray-300 tabular-nums">{effort}</span>
          <span className="text-xs text-gray-600">Effort</span>
        </div>
        <span className="text-gray-700 text-xl">·</span>
        <div className="text-center">
          <span className="block text-2xl font-black text-gray-300 tabular-nums">{performance}</span>
          <span className="text-xs text-gray-600">Performance</span>
        </div>
      </div>

      {/* Earnings breakdown */}
      {earnings && (
        <div className="w-full max-w-xs rounded-xl border border-[#2a2a2a] bg-[#141414] p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-600">Daily Earnings</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Salary</span>
              <span className="font-semibold text-gray-300 tabular-nums">${earnings.salary.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">SPIFF</span>
              <span className="font-semibold text-gray-300 tabular-nums">${earnings.spiff.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Ancillary Premium</span>
              <span className="font-semibold text-gray-300 tabular-nums">${earnings.ancillary.toFixed(2)}</span>
            </div>
            <div className="border-t border-[#2a2a2a] pt-2 mt-2 flex justify-between">
              <span className="text-white font-bold">Total Daily Earned</span>
              <span className="text-green-400 font-black tabular-nums">${earnings.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
