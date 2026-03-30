'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/supabase/client';
import { DailyEntry, BLANK_ENTRY } from '@/types';

export function useEntry(date: string) {
  const [entry, setEntry] = useState<DailyEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('daily_entries')
        .select('*')
        .eq('date', date)
        .maybeSingle();
      if (error) throw error;
      setEntry(data ?? null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load entry');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { fetch(); }, [fetch]);

  const save = useCallback(async (values: Omit<DailyEntry, 'id' | 'date' | 'created_at' | 'updated_at'>) => {
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = { ...values, date };

      const { data, error } = await supabase
        .from('daily_entries')
        .upsert(payload, { onConflict: 'date' })
        .select()
        .single();

      if (error) throw error;
      setEntry(data);
      return data as DailyEntry;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to save entry';
      setError(msg);
      throw new Error(msg);
    } finally {
      setSaving(false);
    }
  }, [date]);

  const deleteEntry = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('daily_entries')
        .delete()
        .eq('date', date);

      if (error) throw error;
      setEntry(null);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to delete entry';
      setError(msg);
      throw new Error(msg);
    } finally {
      setSaving(false);
    }
  }, [date]);

  return { entry, loading, saving, error, save, deleteEntry, refetch: fetch };
}
