import { useLayoutEffect, useRef } from "react";
import { sfx } from "../lib/sound";

interface Props {
  /** Strip of topics to scroll through; the last one is where it lands. */
  items: string[];
  /** Increment to trigger a new spin. */
  spinId: number;
  spinning: boolean;
  landed: boolean;
  packLabel: string;
  onDone: () => void;
}

const DURATION = 1900;

/** Longer topics get a smaller size so they always fit inside the reel. */
const sizeClass = (t: string) => (t.length <= 16 ? "size-l" : t.length <= 30 ? "size-m" : "size-s");

export function Reel({ items, spinId, spinning, landed, packLabel, onDone }: Props) {
  const stripRef = useRef<HTMLUListElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip || spinId === 0) return;
    const itemH = strip.firstElementChild?.getBoundingClientRect().height ?? 92;
    const dist = (items.length - 1) * itemH;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";
    if (reduced) {
      strip.style.transform = `translateY(${-dist}px)`;
      onDoneRef.current();
      return;
    }
    void strip.offsetHeight; // commit the start position before animating
    strip.style.transition = `transform ${DURATION}ms cubic-bezier(.12,.75,.18,1)`;
    strip.style.transform = `translateY(${-dist}px)`;

    // ticks that slow down with the reel
    const timers: number[] = [];
    for (let t = 0, gap = 45; t < DURATION - 250; t += gap, gap *= 1.11) timers.push(window.setTimeout(sfx.tick, t));
    timers.push(window.setTimeout(() => onDoneRef.current(), DURATION + 30));
    return () => timers.forEach(clearTimeout);
    // items are tied to spinId; only re-run on a new spin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId]);

  return (
    <div className={`reel${spinning ? " is-spinning" : ""}${landed ? " is-landed" : ""}`}>
      <span className="reel-eyebrow">Your topic</span>
      {landed && <span className="reel-cat">{packLabel}</span>}
      <div className="reel-window">
        <ul className="reel-strip" ref={stripRef}>
          {items.length ? (
            items.map((t, i) => <li key={`${spinId}-${i}`} className={sizeClass(t)}>{t}</li>)
          ) : (
            <li className="placeholder">Spin to get a topic</li>
          )}
        </ul>
      </div>
    </div>
  );
}
