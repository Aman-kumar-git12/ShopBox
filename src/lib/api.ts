import type { Pack } from "../../shared/types";

export async function fetchPacks(): Promise<Pack[]> {
  const res = await fetch("/api/packs");
  if (!res.ok) throw new Error(`GET /api/packs failed with ${res.status}`);
  return (await res.json()) as Pack[];
}
