import { fmtMins } from "../lib/format";

export function Slider({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="tune-slider">
      <div className="setting-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{fmtMins(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
