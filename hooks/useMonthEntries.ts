'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/supabase/client';
import { DailyEntry } from '@/types';

export function useMonthEntries(year: number, month: number) {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const mo = String(month + 1).padStart(2, '0');
      const start = `${year}-${mo}-01`;
      const lastDay = new Date(year, month + 1, 0).getDate();
      const end = `${year}-${mo}-${String(lastDay).padStart(2, '0')}`;

      const { data, error } = await supabase
        .from('daily_entries')
        .select('*')
        .gte('date', start)
        .lte('date', end)
        .order('date', { ascending: true });

      if (error) throw error;
      setEntries(data ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load entries');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => { fetch(); }, [fetch]);

  const getEntry = useCallback((date: string) => {
    return entries.find(e => e.date === date) ?? null;
  }, [entries]);

  return { entries, loading, error, getEntry, refetch: fetch };
}
