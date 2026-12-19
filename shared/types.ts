export type Mode = "quick" | "prepared";

export interface Pack {
  id: string;
  emoji: string;
  label: string;
  topics: string[];
}
