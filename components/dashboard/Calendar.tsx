'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DailyEntry } from '@/types';
import { calculateDayScores, getScoreLabel } from '@/lib/scoring';
import { localDateString, formatMonthYear, isWeekday } from '@/lib/utils';
import { calculateDailyEarningsBreakdown } from '@/lib/earnings';
import { useSettings } from '@/hooks/useSettings';

interface CalendarProps {
  entries: DailyEntry[];
  year: number;
  month: number;
  onMonthChange: (year: number, month: number) => void;
  settings?: any;
}

export function Calendar({ entries, year, month, onMonthChange, settings }: CalendarProps) {
  const router = useRouter();

  const entryMap = new Map(entries.map(e => [e.date, e]));

  const firstDay = new Date(year, month, 1);
  // Start week on Monday: shift Sunday (0) to position 6, Mon=0 … Sat=5
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const today = localDateString(new Date());

  const prevMonth = () => {
    if (month === 0) onMonthChange(year - 1, 11);
    else onMonthChange(year, month - 1);
  };
  const nextMonth = () => {
    if (month === 11) onMonthChange(year + 1, 0);
    else onMonthChange(year, month + 1);
  };

  const DAY_HEADERS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevMonth}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 active:bg-[#1e1e1e]"
        >
          ‹
        </button>
        <span className="text-sm font-semibold text-gray-300">
          {formatMonthYear(year, month)}
        </span>
        <button
          onClick={nextMonth}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 active:bg-[#1e1e1e]"
        >
          ›
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_HEADERS.map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-gray-600 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;

          const mo = String(month + 1).padStart(2, '0');
          const da = String(day).padStart(2, '0');
          const dateStr = `${year}-${mo}-${da}`;
          const cellDate = new Date(year, month, day);
          const isToday = dateStr === today;
          const entry = entryMap.get(dateStr);
          const isWD = isWeekday(cellDate);

          let bg = 'bg-[#141414]';
          let textColor = isWD ? 'text-gray-600' : 'text-[#2a2a2a]';
          let scoreText: string | null = null;
          let dotColor: string | null = null;
          let earnedAmount: number | null = null;

          if (entry && settings) {
            const { combined } = calculateDayScores(entry);
            const { color } = getScoreLabel(combined);
            const earnings = calculateDailyEarningsBreakdown(entry, settings);
            bg = '';
            dotColor = color;
            scoreText = String(combined);
            earnedAmount = earnings.total;
            textColor = 'text-white';
          }

          // All days go to entry/edit form
          const href = `/entry/${dateStr}`;

          return (
            <button
              key={dateStr}
              onClick={() => router.push(href)}
              className={`relative flex flex-col items-center justify-center rounded-lg py-2 px-1 active:opacity-70 text-center ${bg} ${isToday ? 'ring-1 ring-blue-500' : ''}`}
              style={entry && dotColor ? { backgroundColor: `${dotColor}18` } : undefined}
            >
              <span className={`text-xs font-semibold ${textColor}`}>{day}</span>
              {scoreText && dotColor && (
                <>
                  <span className="text-[9px] font-black tabular-nums" style={{ color: dotColor }}>
                    {scoreText}
                  </span>
                  {earnedAmount !== null && (
                    <span className="text-[8px] text-gray-400 tabular-nums">
                      ${Math.round(earnedAmount)}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
