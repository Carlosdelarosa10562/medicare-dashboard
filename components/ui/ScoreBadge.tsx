import { getScoreLabel } from '@/lib/scoring';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md';
}

export function ScoreBadge({ score, size = 'md' }: ScoreBadgeProps) {
  const { label, color } = getScoreLabel(score);
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 font-bold ${textSize}`}
      style={{ color, backgroundColor: `${color}22` }}
    >
      {label}
    </span>
  );
}
