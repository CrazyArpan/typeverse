export type ModeKind = "time" | "sentences" | "custom";
export interface ModeConfig {
  kind: ModeKind;
  n: number;
  label: string;
}

export const MODES = {
  time15: { kind: "time", n: 15, label: "15s" },
  time30: { kind: "time", n: 30, label: "30s" },
  time60: { kind: "time", n: 60, label: "60s" },
  time120: { kind: "time", n: 120, label: "2 min" },
  time180: { kind: "time", n: 180, label: "3 min" },
  time300: { kind: "time", n: 300, label: "5 min" },
  sent3: { kind: "sentences", n: 3, label: "3 sentences" },
  para: { kind: "sentences", n: 8, label: "paragraph" },
  custom: { kind: "custom", n: 0, label: "custom" },
} as const satisfies Record<string, ModeConfig>;

export type ModeKey = keyof typeof MODES;

export const THEMES = ["dark", "light", "sepia", "ocean"] as const;

export const FONTS = [
  { name: "mono", stack: "ui-monospace, Menlo, Consolas, monospace" },
  { name: "serif", stack: "Georgia, 'Times New Roman', serif" },
  { name: "sans", stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
] as const;

export const CARETS = ["block", "line", "under"] as const;

const SENTENCES: readonly string[] = [
  "The morning light spilled across the quiet kitchen table.",
  "She wrote every idea on a small card and pinned it to the wall.",
  "Rain tapped softly against the window while the kettle began to hum.",
  "Good typing comes from rhythm, patience, and steady practice.",
  "The river bends past the old mill before it reaches the sea.",
  "He opened the book and found a note from his grandmother inside.",
  "Every great project starts with one small decision made on a Tuesday.",
  "The train was late again, so we walked the last mile in the cold.",
  "Clear goals make it easier to measure progress over several weeks.",
  "A good map shows the roads, but a good guide shows the shortcuts.",
  "The garden was full of tomatoes, basil, and the smell of warm soil.",
  "Can you hear the birds singing before the sun comes over the hill?",
  "Learning a new skill feels slow at first, then suddenly becomes natural.",
  "The city lights flickered on one by one as the evening grew darker.",
  "Our team reviewed the design, fixed the layout, and shipped it by noon.",
  "Silence can be more powerful than a long speech delivered without care.",
  "Write the first draft quickly, then return later with a fresh and calm mind.",
  "The museum was quiet on Sunday, and every painting seemed to breathe.",
  "Hard work is rarely visible, yet it shapes every result people admire.",
  "Do you remember the summer when we built a raft and floated downstream?",
  "A careful reader notices small details that most people quickly overlook.",
  "The coffee shop on the corner always smells of cinnamon and fresh bread.",
  "Practice a little every day, and your fingers will learn the way home.",
  "The mountains looked blue in the distance as the road wound upward.",
  "Small habits add up over time and quietly change the way we live.",
  "Please save your work often, because unexpected problems can appear at any moment.",
  "The orchestra tuned their instruments and waited for the conductor to lift his baton.",
  "Fresh ideas often appear when we step away from the desk and take a walk.",
  "The children laughed as they chased bubbles across the sunny park lawn.",
  "Good design feels simple, but it takes many careful choices to achieve that feeling.",
  "Night fell over the harbor, and the boats rocked gently against their ropes.",
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Returns `count` random sentences; commas and semicolons are removed when punctuation is off. */
export function makeSentences(count: number, punct: boolean): string[] {
  return Array.from({ length: count }, () => {
    const s = pick(SENTENCES);
    return punct ? s : s.replace(/[,;:]/g, "");
  });
}
