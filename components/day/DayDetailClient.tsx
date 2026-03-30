'use client';

import { useRouter } from 'next/navigation';
import { DailyEntry, DayScores } from '@/types';
import { formatDayLabel } from '@/lib/utils';
import { calculateDailyEarningsBreakdown, DailyEarningsBreakdown } from '@/lib/earnings';
import { useSettings } from '@/hooks/useSettings';
import { ScoreBreakdown } from './ScoreBreakdown';
import { RawInputs } from './RawInputs';
import { CoachingInsight } from '@/components/dashboard/CoachingInsight';

interface DayDetailClientProps {
  date: string;
  entry: DailyEntry;
  scores: DayScores;
  label: string;
  color: string;
  coaching: string;
  summary?: string;
}

export function DayDetailClient({
  date,
  entry,
  scores,
  label,
  color,
  coaching,
  summary,
}: DayDetailClientProps) {
  const router = useRouter();
  const { settings } = useSettings();

  const earnings: DailyEarningsBreakdown | null = settings 
    ? calculateDailyEarningsBreakdown(entry, settings)
    : null;

  return (
    <div className="flex flex-col gap-4 px-4 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <button
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1e1e] text-gray-400 active:bg-[#2a2a2a]"
        >
          ‹
        </button>
        <p className="text-sm font-semibold text-white">{formatDayLabel(date)}</p>
      </div>

      {/* Combined score */}
      <div className="flex flex-col items-center py-6 text-center">
        <span className="text-[100px] font-black leading-none text-white tabular-nums">
          {scores.combined}
        </span>
        <span className="mt-3 text-lg font-bold uppercase tracking-wider px-3 py-1 rounded-lg" style={{ backgroundColor: `${color}20`, color }}>
          {label}
        </span>
        {summary && (
          <p className="mt-2 text-sm text-gray-400">{summary}</p>
        )}
        <div className="mt-4 flex gap-6 text-sm text-gray-400">
          <span>Effort <span className="font-bold text-white">{scores.effort.total}</span></span>
          <span className="text-gray-700">·</span>
          <span>Perf <span className="font-bold text-white">{scores.performance.total}</span></span>
        </div>
      </div>

      {/* Daily earnings breakdown */}
      {earnings && (
        <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] p-4">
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

      {/* Coaching */}
      <CoachingInsight summary={coaching} />

      {/* Score Breakdowns */}
      <ScoreBreakdown title="Effort Score" breakdown={scores.effort} />
      <ScoreBreakdown title="Performance Score" breakdown={scores.performance} />

      {/* Raw Inputs */}
      <RawInputs entry={entry} />

      {/* Edit button */}
      <button
        onClick={() => router.push(`/entry/${date}`)}
        className="w-full rounded-xl border border-[#2a2a2a] bg-[#141414] py-4 text-sm font-bold text-gray-300 active:bg-[#1e1e1e]"
      >
        Edit This Day
      </button>
    </div>
  );
}
