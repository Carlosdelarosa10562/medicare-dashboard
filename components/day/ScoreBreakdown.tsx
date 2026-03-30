import { ScoreBreakdown as ScoreBreakdownType } from '@/types';
import { getScoreLabel } from '@/lib/scoring';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface ScoreBreakdownProps {
  title: string;
  breakdown: ScoreBreakdownType;
}

export function ScoreBreakdown({ title, breakdown }: ScoreBreakdownProps) {
  const { label, color } = getScoreLabel(breakdown.total);

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">{title}</p>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-white tabular-nums">{breakdown.total}</span>
          <span className="text-xs font-bold" style={{ color }}>{label}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {breakdown.items.map(item => (
          <div key={item.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">{item.label}</span>
              <span className="font-semibold text-gray-300 tabular-nums">
                {Math.round(item.points)}<span className="text-gray-600">/{item.maxPoints}</span>
              </span>
            </div>
            <ProgressBar pct={item.pct} color={color} />
          </div>
        ))}
      </div>
    </div>
  );
}
