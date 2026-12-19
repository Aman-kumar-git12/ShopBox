import { useRef } from "react";
import type { Mode } from "../../shared/types";
import { MODE_INFO } from "../lib/constants";

const MODES: Mode[] = ["quick", "prepared"];

export function ModeSwitch({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = MODES.indexOf(value);

  const move = (delta: number) => {
    const next = (index + delta + MODES.length) % MODES.length;
    onChange(MODES[next]);
    refs.current[next]?.focus();
  };

  return (
    <>
      <span className="field-label" id="modeLabel">Mode</span>
      <div
        className="modes"
        role="radiogroup"
        aria-labelledby="modeLabel"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(1); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(-1); }
        }}
      >
        <span className="mode-thumb" aria-hidden="true" style={{ "--i": index } as React.CSSProperties} />
        {MODES.map((m, i) => (
          <button
            key={m}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={m === value}
            tabIndex={m === value ? 0 : -1}
            className="mode-option"
            onClick={() => onChange(m)}
          >
            {MODE_INFO[m].label}
          </button>
        ))}
      </div>
      <p className="mode-blurb">{MODE_INFO[value].blurb}</p>
    </>
  );
}
