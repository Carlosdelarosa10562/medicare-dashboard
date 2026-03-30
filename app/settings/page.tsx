'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSettings } from '@/hooks/useSettings';
import { APP_CONFIG } from '@/config/app.config';

export default function SettingsPage() {
  const router = useRouter();
  const { settings, loading, saving, error, update } = useSettings();

  const [effectuationRate, setEffectuationRate] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!loading) {
      setEffectuationRate(String(settings.effectuation_rate));
      setMonthlySalary(String(settings.monthly_salary));
    }
  }, [loading, settings]);

  const handleSave = async () => {
    const rate = parseFloat(effectuationRate);
    const salary = parseFloat(monthlySalary);

    if (isNaN(rate) || rate <= 0 || rate > 1) return;
    if (isNaN(salary) || salary <= 0) return;

    await update({ effectuation_rate: rate, monthly_salary: salary });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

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
          <p className="text-xs text-gray-500 uppercase tracking-widest">Configuration</p>
          <p className="text-sm font-semibold text-white">Settings</p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-600 py-10 text-center">Loading…</p>
      ) : (
        <>
          {/* Effectuation Rate */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              Effectuation Rate
            </label>
            <p className="text-xs text-gray-600">
              Fraction of sold policies that become effective. Default: {APP_CONFIG.compensation.defaultEffectuationRate}
            </p>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              max="1"
              value={effectuationRate}
              onChange={e => setEffectuationRate(e.target.value)}
              className="w-full rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Monthly Salary */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              Monthly Salary ($)
            </label>
            <p className="text-xs text-gray-600">
              Fixed monthly salary. Default: ${APP_CONFIG.compensation.defaultMonthlySalary}
            </p>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={monthlySalary}
              onChange={e => setMonthlySalary(e.target.value)}
              className="w-full rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-900/30 px-3 py-2 text-sm text-red-400">{error}</p>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-xl bg-blue-600 py-4 text-base font-bold text-white active:bg-blue-700 disabled:opacity-50"
          >
            {saved ? '✓ Saved' : saving ? 'Saving…' : 'Save Settings'}
          </button>
        </>
      )}
    </div>
  );
}
