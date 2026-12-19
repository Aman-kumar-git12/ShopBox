import type { Mode } from "../../shared/types";

export const MODE_INFO: Record<Mode, { label: string; blurb: string }> = {
  quick: { label: "🧠 Off the cuff", blurb: "No prep. Think fast on your feet." },
  prepared: { label: "🔍 Deep research", blurb: "Read up and plan first, then speak." },
};

/** Point → Reason → Example → Point. `until` is the fraction of the speech where the stage ends. */
export const STAGES = [
  { label: "Point", until: 0.2, tip: "Say your main point in one sentence." },
  { label: "Reason", until: 0.45, tip: "Why do you believe it?" },
  { label: "Example", until: 0.8, tip: "Make it concrete: a story, a fact or a moment." },
  { label: "Point", until: 1, tip: "Land it. Repeat your point, stronger." },
] as const;

