import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Mode, Pack } from "../shared/types";
import { Dialog } from "./components/Dialog";
import { ModeSwitch } from "./components/ModeSwitch";
import { PackPicker } from "./components/PackPicker";
import { Reel } from "./components/Reel";
import { Slider } from "./components/Slider";
import { TimerOverlay } from "./components/TimerOverlay";
import { Toggle } from "./components/Toggle";
import { fetchPacks } from "./lib/api";
import { fmtMins, pick } from "./lib/format";
import { SPIN_SOUNDS, isSpinSound, setSoundEnabled, setSpinSound, sfx, unlockAudio, type SpinSound } from "./lib/sound";
import { useStoredState } from "./lib/useStoredState";

const isMode = (v: unknown): v is Mode => v === "quick" || v === "prepared";
const inRange = (min: number, max: number) => (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

type Load = { status: "loading" } | { status: "ready"; packs: Pack[] } | { status: "error" };
type Topic = { text: string; pack: Pack };

export default function App() {
  /* settings, remembered in this browser */
  const [mode, setMode] = useStoredState<Mode>("mode", "quick", isMode);
  const [packId, setPackId] = useStoredState("pack", "words");
  const [speechMin, setSpeechMin] = useStoredState("speechMin", 2, inRange(1, 10));
  const [prepMin, setPrepMin] = useStoredState("prepMinV2", 15, inRange(5, 60));
  const [guide, setGuide] = useStoredState("guide", true);
  const [sound, setSound] = useStoredState("sound", true);
  useEffect(() => setSoundEnabled(sound), [sound]);
  const [spinSound, setSpinSoundPref] = useStoredState<SpinSound>("spinSound", "click", isSpinSound);
  useEffect(() => setSpinSound(spinSound), [spinSound]);

  /* topic packs from the server */
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const loadPacks = useCallback(() => {
    setLoad({ status: "loading" });
    fetchPacks().then((packs) => setLoad({ status: "ready", packs }), () => setLoad({ status: "error" }));
  }, []);
  useEffect(loadPacks, [loadPacks]);

  const packs = load.status === "ready" ? load.packs : [];
  const pool = useMemo<Topic[]>(() => {
    // Deep research draws from every pack; Off the cuff uses the chosen pack
    const chosen = mode === "prepared" ? packs : packs.filter((p) => p.id === packId);
    const source = chosen.length ? chosen : packs.slice(0, 1);
    return source.flatMap((pack) => pack.topics.map((text) => ({ text, pack })));
  }, [packs, packId, mode]);

  /* reel */
  const [reelItems, setReelItems] = useState<string[]>([]);
  const [spinId, setSpinId] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  const pendingRef = useRef<Topic | null>(null);

  const spin = useCallback(() => {
    if (spinning || !pool.length) return;
    unlockAudio();
    let chosen = pick(pool);
    for (let i = 0; i < 10 && pool.length > 1 && chosen.text === topic?.text; i++) chosen = pick(pool);
    pendingRef.current = chosen;
    setReelItems([topic?.text ?? "…", ...Array.from({ length: 26 }, () => pick(pool).text), chosen.text]);
    setTopic(null);
    setSpinning(true);
    setSpinId((n) => n + 1);
  }, [spinning, pool, topic]);

  const onLanded = useCallback(() => {
    setSpinning(false);
    setTopic(pendingRef.current);
    sfx.land();
  }, []);

  /* settings popup */
  const [settingsOpen, setSettingsOpen] = useState(false);

  /* timer */
  const [timerOpen, setTimerOpen] = useState(false);
  const start = useCallback(() => {
    if (!topic || spinning) return;
    unlockAudio();
    setTimerOpen(true);
  }, [topic, spinning]);
  const closeTimer = useCallback(() => setTimerOpen(false), []);
  const spinAgain = useCallback(() => {
    setTimerOpen(false);
    setTimeout(spin, 120);
  }, [spin]);

  /* keyboard: Space spins, Enter starts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const el = e.target as HTMLElement;
      if (["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(el.tagName) || el.closest("[role=listbox]")) return;
      if (e.key === " ") { e.preventDefault(); spin(); }
      else if (e.key === "Enter") { e.preventDefault(); start(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [spin, start]);


  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
      </div>

      <div className="shell">
        <header className="brand">
          <h1 className="wordmark">Soapbox</h1>
          <p className="tagline">Spin a topic. Talk it out.</p>
          <p className="credit">
            made by
            <a className="credit-link" href="https://www.linkedin.com/in/aman-kumar-681633359/" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
              </svg>
              Aman Kumar
              <span className="sr-only">(LinkedIn, opens in a new tab)</span>
            </a>
          </p>
        </header>

        <main className="main">
          <section className="setup" aria-label="Session setup">
            <ModeSwitch value={mode} onChange={setMode} />
            {mode === "prepared" ? (
              <p className="all-packs">🎲 Random topic from all {packs.length || ""} packs</p>
            ) : (
              <PackPicker
                packs={packs}
                value={packId}
                onChange={setPackId}
                disabled={load.status !== "ready"}
                placeholder={load.status === "loading" ? "Loading topics…" : load.status === "error" ? "Topics unavailable" : undefined}
              />
            )}
          </section>

          <section className="stage" aria-label="Your topic">
            {load.status === "error" ? (
              <div className="reel reel-error" role="alert">
                <p>Couldn't load topics. Is the server running?</p>
                <button className="btn secondary" type="button" onClick={loadPacks}>Try again</button>
              </div>
            ) : (
              <Reel items={reelItems} spinId={spinId} spinning={spinning} landed={!!topic} packLabel={topic ? `${topic.pack.emoji} ${topic.pack.label}` : ""} onDone={onLanded} />
            )}
            <p className="sr-only" aria-live="polite">{topic ? `Your topic: ${topic.text}` : ""}</p>
          </section>

          <div className="actions">
            <button className="btn primary" type="button" onClick={spin} disabled={spinning || !pool.length}>
              {topic ? "Spin again" : "Spin a topic"}
            </button>
            <button className="btn secondary" type="button" onClick={start} disabled={!topic || spinning}>
              {mode === "prepared" ? `Start ${fmtMins(prepMin)} research` : `Start ${fmtMins(speechMin)} timer`}
            </button>
            <button className="btn icon" type="button" onClick={() => setSettingsOpen(true)} aria-label="Settings">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </main>
      </div>

      <Dialog open={settingsOpen} id="settingsDialog" labelledBy="settingsTitle" onDismiss={() => setSettingsOpen(false)} closeOnBackdrop>
        <div className="settings">
          <h2 id="settingsTitle" className="settings-title">Settings</h2>
          <Slider id="speechLen" label="Speak for" value={speechMin} min={1} max={10} onChange={setSpeechMin} />
          {mode === "prepared" && <Slider id="prepLen" label="Research for" value={prepMin} min={5} max={60} onChange={setPrepMin} />}
          <Toggle label="Structure guide" desc="Point → Reason → Example → Point" checked={guide} onChange={setGuide} />
          <Toggle label="Sound" desc="Ticks, chimes and countdown" checked={sound} onChange={setSound} />
          <div className={`spin-sounds${sound ? "" : " is-off"}`}>
            <span className="spin-sounds-label" id="spinSoundLabel">Spin sound</span>
            <div className="spin-sound-list" role="radiogroup" aria-labelledby="spinSoundLabel">
              {SPIN_SOUNDS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={spinSound === s.id}
                  className="spin-sound"
                  disabled={!sound}
                  onClick={() => { setSpinSoundPref(s.id); sfx.preview(s.id); }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <button className="btn primary" type="button" onClick={() => setSettingsOpen(false)}>Done</button>
        </div>
      </Dialog>

      {topic && (
        <TimerOverlay
          open={timerOpen}
          topic={topic.text}
          mode={mode}
          speechMin={speechMin}
          prepMin={prepMin}
          guide={guide}
          onClose={closeTimer}
          onSpinAgain={spinAgain}
        />
      )}
    </>
  );
}
