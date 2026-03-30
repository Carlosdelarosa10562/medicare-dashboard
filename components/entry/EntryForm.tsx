'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DailyEntry, BLANK_ENTRY } from '@/types';
import { useEntry } from '@/hooks/useEntry';
import { calculateDayScores } from '@/lib/scoring';
import { generateCoachingInsight } from '@/lib/coaching';
import { formatDayLabel } from '@/lib/utils';
import { ActivitySection } from './ActivitySection';
import { PresentationsSection } from './PresentationsSection';
import { SalesSection } from './SalesSection';
import { QualityRater } from './QualityRater';
import { CoachingInsightCard } from './CoachingInsightCard';

interface EntryFormProps {
  date: string;
}

export function EntryForm({ date }: EntryFormProps) {
  const router = useRouter();
  const { entry, loading, saving, error, save, deleteEntry } = useEntry(date);

  const [values, setValues] = useState<Omit<DailyEntry, 'id' | 'date' | 'created_at' | 'updated_at'>>(BLANK_ENTRY);
  const [initialized, setInitialized] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCoaching, setShowCoaching] = useState(false);

  // Once entry loads, seed the form
  if (!initialized && !loading) {
    if (entry) {
      const { id, date: _d, created_at, updated_at, ...rest } = entry;
      setValues(rest);
    }
    setInitialized(true);
  }

  const patch = (partial: Partial<typeof values>) => {
    setValues(v => ({ ...v, ...partial }));
  };

  const handleFinish = async () => {
    try {
      await save(values);
      // Show coaching insights before returning to calendar
      setShowCoaching(true);
    } catch {
      // error displayed inline
    }
  };

  const handleResetConfirm = async () => {
    try {
      await deleteEntry();
      // Redirect to calendar with fresh data fetch
      // This ensures the day appears completely untouched
      router.push('/');
    } catch {
      // error displayed inline
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="text-gray-600 text-sm">Loading…</span>
      </div>
    );
  }

  // Show coaching insights after successful save
  if (showCoaching) {
    // Create full entry object for scoring
    const fullEntry: DailyEntry = {
      ...values,
      date,
    };
    const scores = calculateDayScores(fullEntry);
    const coaching = generateCoachingInsight(fullEntry, scores);

    return (
      <div className="flex flex-col gap-6 px-4 pb-10">
        {/* Header */}
        <div className="pt-4">
          <p className="text-xs text-gray-600 uppercase tracking-widest">Day saved</p>
          <p className="text-lg font-bold text-white">{formatDayLabel(date)}</p>
        </div>

        {/* Coaching Card */}
        <CoachingInsightCard insight={coaching} date={date} />

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-4">
          <button
            onClick={() => router.push('/')}
            className="w-full rounded-xl bg-blue-600 py-4 text-base font-bold text-white active:bg-blue-700 transition-colors"
          >
            Back to Calendar
          </button>
          <button
            onClick={() => setShowCoaching(false)}
            className="w-full rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] py-3 text-base font-bold text-gray-300 active:bg-[#2a2a2a] transition-colors"
          >
            Edit This Day
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <button
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1e1e] text-gray-400 active:bg-[#2a2a2a]"
        >
          ‹
        </button>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-widest">
            {entry ? 'Update' : 'Log'} Day
          </p>
          <p className="text-sm font-semibold text-white">{formatDayLabel(date)}</p>
        </div>
      </div>

      <ActivitySection values={values} onChange={patch} />
      <Divider />
      <PresentationsSection values={values} onChange={patch} />
      <Divider />
      <SalesSection values={values} onChange={patch} />
      <Divider />
      <QualityRater values={values} onChange={patch} />

      {error && (
        <p className="rounded-lg bg-red-900/30 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      <div className="flex flex-col gap-3 pt-2">
        <button
          onClick={handleFinish}
          disabled={saving}
          className="w-full rounded-xl bg-blue-600 py-4 text-base font-bold text-white active:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : 'Finish'}
        </button>

        {entry && (
          <button
            onClick={() => setShowResetConfirm(true)}
            disabled={saving}
            className="w-full rounded-xl border border-red-900/50 bg-red-900/10 py-3 text-sm font-bold text-red-400 active:bg-red-900/20 disabled:opacity-50 transition-colors"
          >
            Reset Day
          </button>
        )}
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 flex items-end z-50">
          {/* Backdrop */}
          <button
            onClick={() => setShowResetConfirm(false)}
            className="absolute inset-0 bg-black/50"
          />
          
          {/* Modal */}
          <div className="relative w-full bg-[#141414] rounded-t-2xl border-t border-[#2a2a2a] px-4 py-6">
            <p className="text-base font-bold text-white mb-2">Reset this day?</p>
            <p className="text-sm text-gray-400 mb-6">
              This will permanently delete all data for {formatDayLabel(date)}. This action cannot be undone.
            </p>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleResetConfirm}
                disabled={saving}
                className="w-full rounded-xl bg-red-600 py-3 text-base font-bold text-white active:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Resetting…' : 'Yes, Reset Day'}
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                disabled={saving}
                className="w-full rounded-xl bg-[#1e1e1e] py-3 text-base font-bold text-gray-300 active:bg-[#2a2a2a] disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Divider() {
  return <hr className="border-[#2a2a2a]" />;
}
