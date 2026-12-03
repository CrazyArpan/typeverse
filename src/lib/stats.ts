export interface HistoryEntry {
  t: number;
  mode: string;
  wpm: number;
  acc: number;
}

export interface Store {
  history: HistoryEntry[];
  pb: Record<string, number>;
}

const STORAGE_KEY = "typeverse:v3";

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Store) : { history: [], pb: {} };
  } catch {
    return { history: [], pb: {} };
  }
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage may be unavailable; progress is simply not saved */
  }
}

/** Net WPM: correctly typed characters / 5, per minute. */
export function netWpm(typed: string, text: string, seconds: number): number {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) correct++;
  return Math.round((correct / 5 / Math.max(seconds, 1)) * 60);
}

export function accuracy(keys: number, misses: number): number {
  return keys ? Math.round(((keys - misses) / keys) * 100) : 100;
}

/** 100 minus the coefficient of variation of per-second speed samples. */
export function consistency(samples: number[]): number {
  if (!samples.length) return 100;
  const mean = samples.reduce((s, x) => s + x, 0) / samples.length;
  if (!mean) return 100;
  const sd = Math.sqrt(samples.reduce((s, x) => s + (x - mean) ** 2, 0) / samples.length);
  return Math.max(0, Math.round(100 - (sd / mean) * 100));
}

export function fmtTime(seconds: number): string {
  const s = Math.ceil(seconds);
  if (s < 60) return String(s);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Counts sentences fully typed, using sentence-ending punctuation followed by a space or the end. */
export function countSentences(text: string, typed: string): number {
  let n = 0;
  const re = /[.!?](?= |$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) if (typed.length > m.index + 1) n++;
  return n;
}
