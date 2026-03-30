interface SalesValues {
  medicare_sales: number;
  ancillary_sales: number;
  total_ancillary_premium: number;
}

interface Props {
  values: SalesValues;
  onChange: (v: Partial<SalesValues>) => void;
}

export function SalesSection({ values, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Sales</p>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Medicare Sales"
          value={String(values.medicare_sales)}
          onChange={v => onChange({ medicare_sales: parseInt(v) || 0 })}
          type="number"
        />
        <Field
          label="Ancillary Sales"
          value={String(values.ancillary_sales)}
          onChange={v => onChange({ ancillary_sales: parseInt(v) || 0 })}
          type="number"
        />
        <div className="col-span-2 flex flex-col gap-1">
          <label className="text-xs text-gray-500">Total Ancillary Premium ($)</label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            placeholder="0.00"
            value={String(values.total_ancillary_premium)}
            onChange={e => onChange({ total_ancillary_premium: Math.max(0, parseFloat(e.target.value) || 0) })}
            className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white placeholder-gray-700 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type }: {
  label: string; value: string; onChange: (v: string) => void; type: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">{label}</label>
      <input
        type={type}
        inputMode="numeric"
        min="0"
        placeholder="0"
        value={value}
        onChange={e => {
          const val = e.target.value;
          // Allow empty string or numbers >= 0
          if (val === '' || (!isNaN(parseInt(val)) && parseInt(val) >= 0)) {
            onChange(val);
          }
        }}
        className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-3 text-base text-white placeholder-gray-700 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
