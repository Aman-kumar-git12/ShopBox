import { useEffect, useId, useRef, useState } from "react";
import type { Pack } from "../../shared/types";

interface Option {
  id: string;
  emoji: string;
  label: string;
  meta: string;
}

interface Props {
  packs: Pack[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  /** Shown on the trigger while packs are loading or unavailable. */
  placeholder?: string;
}

/** Accessible custom listbox for choosing a topic pack. */
export function PackPicker({ packs, value, onChange, disabled, placeholder }: Props) {
  const options: Option[] = packs.map((p) => ({ id: p.id, emoji: p.emoji, label: p.label, meta: `${p.topics.length}` }));
  const selectedIndex = Math.max(0, options.findIndex((o) => o.id === value));
  const selected: Option | undefined = options[selectedIndex];

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selectedIndex);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const labelId = useId();

  const openMenu = () => {
    if (disabled) return;
    setActive(selectedIndex);
    setOpen(true);
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const choose = (i: number) => {
    onChange(options[i].id);
    close(true);
  };

  // Focus the list when it opens; keep the active option in view.
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((i) => Math.min(last, i + 1)); break;
      case "ArrowUp": e.preventDefault(); setActive((i) => Math.max(0, i - 1)); break;
      case "Home": e.preventDefault(); setActive(0); break;
      case "End": e.preventDefault(); setActive(last); break;
      case "Enter":
      case " ": e.preventDefault(); choose(active); break;
      case "Escape": e.preventDefault(); e.stopPropagation(); close(true); break;
      case "Tab": close(false); break;
      default:
        // type-ahead: jump to the next pack starting with the typed letter
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const k = e.key.toLowerCase();
          const order = options.map((_, i) => (active + 1 + i) % options.length);
          const hit = order.find((i) => options[i].label.toLowerCase().startsWith(k));
          if (hit !== undefined) setActive(hit);
        }
    }
  };

  return (
    <div className="picker" ref={rootRef}>
      <span className="field-label" id={labelId}>Topic pack</span>
      <button
        ref={triggerRef}
        type="button"
        className="picker-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelId} ${listId}-value`}
        disabled={disabled}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openMenu(); }
        }}
      >
        <span className="picker-emoji" aria-hidden="true">{placeholder || !selected ? "…" : selected.emoji}</span>
        <span className="picker-text" id={`${listId}-value`}>
          <span className="picker-name">{placeholder ?? selected?.label ?? "Loading topics…"}</span>
        </span>
        <span className={`picker-caret${open ? " is-open" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          className="picker-menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={`${listId}-opt-${active}`}
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-opt-${i}`}
              data-index={i}
              role="option"
              aria-selected={i === selectedIndex}
              className={`picker-option${i === active ? " is-active" : ""}${i === selectedIndex ? " is-selected" : ""}`}
              onPointerMove={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span className="picker-emoji" aria-hidden="true">{o.emoji}</span>
              <span className="picker-option-label">{o.label}</span>
              <span className="picker-count">{o.meta}</span>
              <span className="picker-check" aria-hidden="true">{i === selectedIndex ? "✓" : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
