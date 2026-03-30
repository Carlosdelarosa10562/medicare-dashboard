'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/supabase/client';
import { UserSettings } from '@/types';
import { APP_CONFIG } from '@/config/app.config';

const DEFAULTS: UserSettings = {
  effectuation_rate: APP_CONFIG.compensation.defaultEffectuationRate,
  monthly_salary: APP_CONFIG.compensation.defaultMonthlySalary,
};

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .maybeSingle();
      if (error) throw error;
      if (data) setSettings(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const update = useCallback(async (values: Partial<UserSettings>) => {
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const merged = { ...settings, ...values };

      if (settings.id) {
        const { data, error } = await supabase
          .from('user_settings')
          .update(merged)
          .eq('id', settings.id)
          .select()
          .single();
        if (error) throw error;
        setSettings(data);
      } else {
        const { data, error } = await supabase
          .from('user_settings')
          .insert(merged)
          .select()
          .single();
        if (error) throw error;
        setSettings(data);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to save settings';
      setError(msg);
      throw new Error(msg);
    } finally {
      setSaving(false);
    }
  }, [settings]);

  return { settings, loading, saving, error, update };
}
