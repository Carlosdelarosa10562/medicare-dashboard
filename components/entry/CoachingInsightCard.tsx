'use client';

import { CoachingInsight } from '@/lib/coaching';

interface CoachingInsightCardProps {
  insight: CoachingInsight;
  date: string;
}

export function CoachingInsightCard({ insight, date }: CoachingInsightCardProps) {
  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-gradient-to-br from-blue-900/10 to-[#141414] px-4 py-5 space-y-4">
      {/* Header */}
      <div className="border-b border-[#2a2a2a] pb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">
          Today's Coaching
        </p>
        <p className="text-lg font-bold text-white">Keep improving.</p>
      </div>

      {/* Daily Insight */}
      <Section
        title="Daily Insight"
        content={insight.dailyInsight}
      />

      {/* Main Improvement */}
      <Section
        title="Focus For Tomorrow"
        content={insight.mainImprovement}
        highlight
      />

      {/* Next-Day Action */}
      <Section
        title="Your Challenge"
        content={insight.nextDayAction}
      />

      {/* Motivational Quote */}
      <div className="rounded-lg bg-blue-900/20 border border-blue-900/40 px-3 py-3 mt-4">
        <p className="text-sm italic text-blue-300 text-center">
          {insight.motivationalQuote}
        </p>
      </div>

      {/* Footer note */}
      <p className="text-xs text-gray-600 text-center pt-2">
        See what changes tomorrow.
      </p>
    </div>
  );
}

function Section({
  title,
  content,
  highlight = false,
}: {
  title: string;
  content: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${
        highlight ? 'text-blue-400' : 'text-gray-500'
      }`}>
        {title}
      </p>
      <p className={`text-sm ${highlight ? 'text-white font-semibold' : 'text-gray-300'}`}>
        {content}
      </p>
    </div>
  );
}
