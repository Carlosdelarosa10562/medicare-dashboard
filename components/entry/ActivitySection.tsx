'use client';

import { useState, useEffect } from 'react';
import { minutesToHHMM } from '@/lib/utils';

interface ActivityValues {
  call_time_minutes: number;
  ready_time_minutes: number;
  calls_taken: number;
  callbacks_made: number;
}

interface Props {
  values: ActivityValues;
  onChange: (v: Partial<ActivityValues>) => void;
}

/**
 * Validate and parse HH:MM duration string.
 * Returns { valid: boolean, minutes: number }
 * Max 12:00, minutes must be 00-59
 */
function validateDurationFormat(input: string): { valid: boolean; minutes: number } {
  const trimmed = input.trim();
  
  if (!trimmed) {
    return { valid: true, minutes: 0 };
  }

  // Match HH:MM or H:MM format
  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return { valid: false, minutes: 0 };
  }

  const hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);

  // Validate ranges: 0-12 hours, 0-59 minutes, and not more than 12:00
  if (hours > 12 || mins > 59 || (hours === 12 && mins > 0)) {
    return { valid: false, minutes: 0 };
  }

  return { valid: true, minutes: hours * 60 + mins };
}

/**
 * Format validated minutes back to HH:MM with leading zeros
 */
function formatToDurationString(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function ActivitySection({ values, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Activity</p>

      <div className="grid grid-cols-2 gap-3">
        <DurationField
          label="Call Time (hours worked)"
          hint="5:30"
          valueMinutes={values.call_time_minutes}
          onChangeMinutes={minutes => onChange({ call_time_minutes: minutes })}
        />
        <DurationField
          label="Ready Time (hours worked)"
          hint="1:45"
          valueMinutes={values.ready_time_minutes}
          onChangeMinutes={minutes => onChange({ ready_time_minutes: minutes })}
        />
        <Field
          label="Calls Taken"
          hint="0"
          type="number"
          value={String(values.calls_taken)}
          onChange={v => onChange({ calls_taken: Math.max(0, parseInt(v) || 0) })}
        />
        <Field
          label="Follow-ups Made"
          hint="0"
          type="number"
          value={String(values.callbacks_made)}
          onChange={v => onChange({ callbacks_made: Math.max(0, parseInt(v) || 0) })}
        />
      </div>
    </div>
  );
}

function DurationField({
  label,
  hint,
  valueMinutes,
  onChangeMinutes,
}: {
  label: string;
  hint: string;
  valueMinutes: number;
  onChangeMinutes: (minutes: number) => void;
}) {
  // Local state preserves exactly what user types
  const [inputValue, setInputValue] = useState(formatToDurationString(valueMinutes));
  const [error, setError] = useState('');

  // Update local input when parent value changes (e.g., loading from DB)
  useEffect(() => {
    setInputValue(formatToDurationString(valueMinutes));
    setError('');
  }, [valueMinutes]);

  const handleBlur = () => {
    const { valid, minutes } = validateDurationFormat(inputValue);

    if (!valid) {
      setError('Format: HH:MM (max 12:00, MM 00-59)');
      return;
    }

    // Blur validation passed, format cleanly for display
    setError('');
    const formatted = formatToDurationString(minutes);
    setInputValue(formatted);
    onChangeMinutes(minutes);
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">{label}</label>
      <input
        type="text"
        inputMode="numeric"
        placeholder={hint}
        value={inputValue}
        onChange={e => {
          setInputValue(e.target.value);
          setError(''); // Clear error as user types new value
        }}
        onBlur={handleBlur}
        className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white placeholder-gray-700 focus:border-blue-500 focus:outline-none"
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

function Field({
  label, hint, type, value, onChange,
}: {
  label: string; hint: string; type: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">{label}</label>
      <input
        type={type}
        inputMode={type === 'number' ? 'numeric' : undefined}
        min={type === 'number' ? '0' : undefined}
        placeholder={hint}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white placeholder-gray-700 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
