import { useCallback, useEffect, useRef, useState } from "react";
import type { Mode } from "../../shared/types";
import { STAGES } from "../lib/constants";
import { fmtClock, fmtMins } from "../lib/format";
import { sfx } from "../lib/sound";
import { Dialog } from "./Dialog";

interface Props {
  open: boolean;
  topic: string;
  mode: Mode;
  speechMin: number;
  prepMin: number;
  guide: boolean;
  onClose: () => void;
  onSpinAgain: () => void;
}

export function TimerOverlay(props: Props) {
  return (
    <Dialog open={props.open} id="timerDialog" labelledBy="timerTopic" onDismiss={props.onClose}>
      <TimerBody {...props} />
    </Dialog>
  );
}

type Phase = "prep" | "ready" | "speech" | "done";
const CIRC = 2 * Math.PI * 108;
const PHASE_LABEL: Record<Phase, string> = { prep: "Research", ready: "Ready", speech: "Speak", done: "Time" };

function TimerBody({ topic, mode, speechMin, prepMin, guide, onClose, onSpinAgain }: Props) {
  const speechSec = speechMin * 60;
  const prepSec = prepMin * 60;

  const [phase, setPhase] = useState<Phase>(mode === "prepared" ? "prep" : "speech");
  const [left, setLeft] = useState(mode === "prepared" ? prepSec : speechSec);
  const [stage, setStage] = useState(0);
  const [status, setStatus] = useState("");

  const barRef = useRef<SVGCircleElement>(null);
  const firstBtnRef = useRef<HTMLButtonElement>(null);
  const speechStartRef = useRef(0);

  const setBar = (p: number) => {
    if (barRef.current) barRef.current.style.strokeDashoffset = String(CIRC * (1 - Math.min(1, Math.max(0, p))));
  };

  const finish = useCallback(
    (timeUp: boolean) => {
      const spoke = Math.round((performance.now() - speechStartRef.current) / 1000);
      setPhase("done");
      setLeft(0);
      setBar(0);
      setStatus(timeUp ? "Time's up. Nicely done." : `Finished after ${fmtClock(spoke)}.`);
      sfx.end();
    },
    [],
  );

  /** Runs a countdown; returns a cleanup that stops it. */
  const runClock = useCallback(
    (total: number, kind: "prep" | "speech") => {
      const start = performance.now();
      if (kind === "speech") speechStartRef.current = start;
      let raf = 0;
      let lastSec = -1;
      let lastStage = -1;
      const tick = (now: number) => {
        const elapsed = (now - start) / 1000;
        const remaining = total - elapsed;
        setBar(remaining / total);
        const sec = Math.ceil(remaining);
        if (sec !== lastSec) {
          lastSec = sec;
          setLeft(remaining);
          if (kind === "speech" && remaining <= 10 && remaining > 0) sfx.beep();
        }
        if (kind === "speech") {
          const frac = elapsed / total;
          const found = STAGES.findIndex((s) => frac < s.until);
          const i = found === -1 ? STAGES.length - 1 : found;
          if (i !== lastStage) {
            if (lastStage !== -1 && guide) sfx.stage();
            lastStage = i;
            setStage(i);
          }
        }
        if (remaining <= 0) {
          if (kind === "prep") setPhase("ready");
          else finish(true);
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    },
    [finish, guide],
  );

  useEffect(() => {
    switch (phase) {
      case "prep":
        setStatus("Read up, then plan your point, a reason and an example.");
        return runClock(prepSec, "prep");
      case "ready":
        setStatus(`Research time's up. Next: ${fmtMins(speechMin)} to speak.`);
        setLeft(speechSec);
        setBar(1);
        sfx.stage();
        return;
      case "speech":
        setStatus("Go.");
        sfx.go();
        return runClock(speechSec, "speech");
      default:
        return;
    }
    // run once per phase
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    firstBtnRef.current?.focus();
  }, [phase]);

  const isPrep = phase === "prep" || phase === "ready";
  const low = phase === "speech" && left <= 10 && left > 0;

  return (
    <div className="timer">
      <p className={`timer-phase${isPrep ? " is-prep" : ""}`}>{PHASE_LABEL[phase]}</p>
      <h2 className="timer-topic" id="timerTopic">{topic}</h2>

      {guide && phase === "speech" && (
        <>
          <ol className="stages" aria-label="Speech structure">
            {STAGES.map((s, i) => (
              <li key={i} className={i < stage ? "is-past" : i === stage ? "is-now" : ""}>{s.label}</li>
            ))}
          </ol>
          <p className="stage-tip">{STAGES[stage].tip}</p>
        </>
      )}

      <div className={`ring${isPrep ? " is-prep" : ""}${low ? " is-low" : ""}${phase === "done" ? " is-done" : ""}`} role="timer">
        <svg viewBox="0 0 240 240" aria-hidden="true">
          <circle className="track" cx="120" cy="120" r="108" />
          <circle className="bar" ref={barRef} cx="120" cy="120" r="108" style={{ strokeDasharray: CIRC }} />
        </svg>
        <span className="ring-digits">{fmtClock(left)}</span>
      </div>

      <p className="timer-status" aria-live="polite">{status}</p>

      <div className="timer-actions">
        {phase === "prep" && (
          <button ref={firstBtnRef} type="button" className="btn primary" onClick={() => setPhase("ready")}>I'm ready</button>
        )}
        {phase === "ready" && (
          <button ref={firstBtnRef} type="button" className="btn primary" onClick={() => setPhase("speech")}>Start speaking</button>
        )}
        {phase === "speech" && (
          <button ref={firstBtnRef} type="button" className="btn primary" onClick={() => finish(false)}>Finish</button>
        )}
        {phase === "done" ? (
          <>
            <button ref={firstBtnRef} type="button" className="btn primary" onClick={onSpinAgain}>🎲 Spin again</button>
            <button type="button" className="btn ghost" onClick={onClose}>Close</button>
          </>
        ) : (
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
        )}
      </div>
    </div>
  );
}
