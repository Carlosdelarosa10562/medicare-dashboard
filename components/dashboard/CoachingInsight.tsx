interface CoachingInsightProps {
  summary: string;
}

export function CoachingInsight({ summary }: CoachingInsightProps) {
  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1">
        Coaching
      </p>
      <p className="text-sm leading-relaxed text-gray-300">{summary}</p>
    </div>
  );
}
