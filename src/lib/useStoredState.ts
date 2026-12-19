import { useEffect, useState } from "react";

const NS = "soapbox:";

/** useState that persists to localStorage. `validate` rejects stale or tampered values. */
export function useStoredState<T>(key: string, initial: T, validate?: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(NS + key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      if (validate ? validate(parsed) : typeof parsed === typeof initial) return parsed as T;
    } catch {
      /* ignore */
    }
    return initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
