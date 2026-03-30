interface PresentationValues {
  medicare_presentations: number;
  ancillary_presentations: number;
}

interface Props {
  values: PresentationValues;
  onChange: (v: Partial<PresentationValues>) => void;
}

export function PresentationsSection({ values, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Presentations</p>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Medicare"
          value={values.medicare_presentations}
          onChange={v => onChange({ medicare_presentations: v })}
        />
        <Field
          label="Ancillary"
          value={values.ancillary_presentations}
          onChange={v => onChange({ ancillary_presentations: v })}
        />
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">{label}</label>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        placeholder="0"
        value={String(value)}
        onChange={e => onChange(Math.max(0, parseInt(e.target.value) || 0))}
        className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white placeholder-gray-700 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
