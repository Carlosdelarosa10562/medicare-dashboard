interface QualityValues {
  stayed_on_script: number;
  handled_objections: number;
  energy_level: number;
  stayed_focused: number;
}

interface Props {
  values: QualityValues;
  onChange: (v: Partial<QualityValues>) => void;
}

const FIELDS: { key: keyof QualityValues; label: string }[] = [
  { key: 'stayed_on_script',    label: 'Script' },
  { key: 'handled_objections',  label: 'Objections' },
  { key: 'energy_level',        label: 'Energy' },
  { key: 'stayed_focused',      label: 'Focus' },
];

export function QualityRater({ values, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Quality (1–10)</p>
      <div className="space-y-4">
        {FIELDS.map(({ key, label }) => (
          <Rater
            key={key}
            label={label}
            value={values[key]}
            onChange={v => onChange({ [key]: v })}
          />
        ))}
      </div>
    </div>
  );
}

function Rater({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-sm font-bold text-white tabular-nums">{value}<span className="text-gray-600">/10</span></span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 rounded py-2 text-xs font-bold transition-colors ${
              n <= value
                ? 'bg-blue-600 text-white'
                : 'bg-[#1e1e1e] text-gray-600 border border-[#2a2a2a]'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
