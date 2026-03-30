import { createClient } from '@/supabase/server';
import { calculateDayScores, getScoreLabel } from '@/lib/scoring';
import { generateCoachingSummary } from '@/lib/coaching';
import { generateScoreSummary } from '@/lib/earnings';
import { formatDayLabel } from '@/lib/utils';
import { DayDetailClient } from '@/components/day/DayDetailClient';

interface Props {
  params: Promise<{ date: string }>;
}

export default async function DayDetailPage({ params }: Props) {
  const { date } = await params;

  const supabase = await createClient();
  const { data: entry } = await supabase
    .from('daily_entries')
    .select('*')
    .eq('date', date)
    .maybeSingle();

  if (!entry) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-20">
        <p className="text-gray-500">No entry for {formatDayLabel(date)}</p>
        <a
          href={`/entry/${date}`}
          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white active:opacity-70"
        >
          Log This Day
        </a>
      </div>
    );
  }

  const scores = calculateDayScores(entry);
  const { label, color } = getScoreLabel(scores.combined);
  const coaching = generateCoachingSummary(entry, scores);
  const summary = generateScoreSummary(scores);

  return (
    <DayDetailClient date={date} entry={entry} scores={scores} label={label} color={color} coaching={coaching} summary={summary} />
  );
}
