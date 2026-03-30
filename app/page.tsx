'use client';

import { useState } from 'react';
import { useMonthEntries } from '@/hooks/useMonthEntries';
import { useSettings } from '@/hooks/useSettings';
import { todayString, formatMonthYear } from '@/lib/utils';
import { Calendar } from '@/components/dashboard/Calendar';
import { CompensationSummary } from '@/components/dashboard/CompensationSummary';

export default function HomePage() {
  const now = new Date();
  const today = todayString();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed

  // Calendar state
  const [calYear, setCalYear] = useState(currentYear);
  const [calMonth, setCalMonth] = useState(currentMonth);

  // Get entries for current calendar view
  const { entries: calEntries } = useMonthEntries(calYear, calMonth);
  const { settings, update: updateSettings } = useSettings();

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-widest">AscendOS</p>
          <p className="text-lg font-bold text-white">Ascend. Perform. Succeed.</p>
          <p className="text-xs text-gray-500 mt-2">{formatMonthYear(calYear, calMonth)}</p>
        </div>
        <button
          onClick={() => {
            // Optional: Add settings navigation here
          }}
          className="text-xs text-gray-600 active:text-gray-400 py-1 px-2"
        >
          ⚙
        </button>
      </div>

      {/* Calendar — Main Focus */}
      <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-4">
        <Calendar
          entries={calEntries}
          year={calYear}
          month={calMonth}
          onMonthChange={(y, m) => {
            setCalYear(y);
            setCalMonth(m);
          }}
          settings={settings}
        />
      </div>

      {/* Compensation Summary */}
      <CompensationSummary
        entries={calEntries}
        settings={settings}
        year={calYear}
        month={calMonth}
        onSettingsUpdate={updateSettings}
      />
    </div>
  );
}
