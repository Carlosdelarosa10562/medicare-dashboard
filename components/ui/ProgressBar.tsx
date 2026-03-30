interface ProgressBarProps {
  pct: number;      // 0–1
  color?: string;
  height?: string;
}

export function ProgressBar({ pct, color = '#3b82f6', height = 'h-1.5' }: ProgressBarProps) {
  return (
    <div className={`w-full rounded-full bg-[#2a2a2a] ${height}`}>
      <div
        className={`rounded-full ${height} transition-all duration-300`}
        style={{ width: `${Math.min(pct * 100, 100)}%`, backgroundColor: color }}
      />
    </div>
  );
}
