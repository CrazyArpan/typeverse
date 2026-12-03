import { useCallback, useEffect, useRef, useState } from "react";
import { MODES, makeSentences, type ModeKey } from "../lib/content";
import { accuracy, consistency, loadStore, netWpm, saveStore } from "../lib/stats";

export type Status = "idle" | "running" | "blowing" | "done";

export interface Result {
  wpm: number;
  raw: number;
  acc: number;
  con: number;
  correct: number;
  keys: number;
  pb: string;
  chart: number[];
}

export interface Test {
  text: string;
  typed: string;
  keys: number;
  misses: number;
  status: Status;
  elapsed: number;
  samples: number[];
  result: Result | null;
}

export interface Options {
  mode: ModeKey;
  punct: boolean;
  strict: boolean;
  sound: boolean;
  customText: string;
}

const TIME_START_SENTENCES = 6;
const EXTEND_WHEN_LEFT = 60;
const BLOW_MS = 2900;

function makeText(o: Options): string {
  const cfg = MODES[o.mode];
  if (cfg.kind === "custom") return o.customText || "type something here";
  const count = cfg.kind === "time" ? TIME_START_SENTENCES : cfg.n;
  return makeSentences(count, o.punct).join(" ");
}

function blankTest(o: Options): Test {
  return { text: makeText(o), typed: "", keys: 0, misses: 0, status: "idle", elapsed: 0, samples: [], result: null };
}

let audio: AudioContext | null = null;
function click(): void {
  try {
    audio ??= new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 700 + Math.random() * 200;
    gain.gain.value = 0.03;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.03);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.04);
  } catch {
    /* audio unsupported */
  }
}

/** All test logic lives here; the UI only renders `test` and calls the handlers. */
export function useTypingTest(opts: Options) {
  const [test, setTest] = useState<Test>(() => blankTest(opts));
  const ref = useRef(test);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const timer = useRef<number | null>(null);
  const revealTimer = useRef<number | null>(null);
  const startedAt = useRef(0);
  const lastSec = useRef(0);

  const commit = useCallback((t: Test) => {
    ref.current = t;
    setTest(t);
  }, []);

  const clearTimers = () => {
    if (timer.current !== null) clearInterval(timer.current);
    if (revealTimer.current !== null) clearTimeout(revealTimer.current);
    timer.current = null;
    revealTimer.current = null;
  };

  const finish = (seconds: number) => {
    const cur = ref.current;
    if (cur.status !== "running") return;
    if (timer.current !== null) clearInterval(timer.current);
    timer.current = null;

    const o = optsRef.current;
    const e = Math.max(seconds, 1);
    const net = netWpm(cur.typed, cur.text, e);
    const raw = Math.round((cur.keys / 5 / e) * 60);
    const acc = accuracy(cur.keys, cur.misses);
    const correct = [...cur.typed].filter((c, i) => c === cur.text[i]).length;
    const chart = cur.samples.length ? cur.samples : [net];

    const store = loadStore();
    const prev = store.pb[o.mode] ?? 0;
    const isPB = net > prev && net > 0;
    if (isPB) store.pb[o.mode] = net;
    store.history = [{ t: Date.now(), mode: o.mode, wpm: net, acc }, ...store.history].slice(0, 10);
    saveStore(store);

    const pb = isPB ? (prev ? "new personal best!" : "first result saved") : prev ? `personal best ${prev} wpm` : "";
    const result: Result = { wpm: net, raw, acc, con: consistency(chart), correct, keys: cur.keys, pb, chart };

    const timed = MODES[o.mode].kind === "time";
    commit({ ...cur, status: timed ? "blowing" : "done", result });
    if (timed) {
      revealTimer.current = window.setTimeout(() => commit({ ...ref.current, status: "done" }), BLOW_MS);
    }
  };

  const tick = () => {
    const cur = ref.current;
    if (cur.status !== "running") return;
    const cfg = MODES[optsRef.current.mode];
    const e = (Date.now() - startedAt.current) / 1000;
    if (cfg.kind === "time" && e >= cfg.n) {
      finish(cfg.n);
      return;
    }
    let samples = cur.samples;
    const sec = Math.floor(e);
    if (sec > lastSec.current) {
      lastSec.current = sec;
      samples = [...samples, netWpm(cur.typed, cur.text, e)];
    }
    commit({ ...cur, elapsed: e, samples });
  };

  const restart = () => {
    clearTimers();
    commit(blankTest(optsRef.current));
  };

  const handleChar = (ch: string) => {
    let cur = ref.current;
    if (cur.status === "blowing" || cur.status === "done") return;
    const o = optsRef.current;
    if (cur.status === "idle") {
      startedAt.current = Date.now();
      lastSec.current = 0;
      timer.current = window.setInterval(tick, 100);
      cur = { ...cur, status: "running" };
    }
    let text = cur.text;
    if (MODES[o.mode].kind === "time" && cur.typed.length > text.length - EXTEND_WHEN_LEFT) {
      text += " " + makeSentences(3, o.punct).join(" ");
    }
    const want = text[cur.typed.length];
    const typed = cur.typed + ch;
    commit({ ...cur, text, typed, keys: cur.keys + 1, misses: cur.misses + (ch === want ? 0 : 1) });
    if (o.sound) click();
    if (MODES[o.mode].kind !== "time" && typed.length >= text.length) {
      finish((Date.now() - startedAt.current) / 1000);
    }
  };

  const handleBackspace = () => {
    const cur = ref.current;
    if (optsRef.current.strict || cur.status !== "running" || !cur.typed.length) return;
    commit({ ...cur, typed: cur.typed.slice(0, -1) });
  };

  // Start a fresh test whenever the mode, punctuation or custom text changes.
  useEffect(() => {
    restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.mode, opts.punct, opts.customText]);

  useEffect(() => clearTimers, []);

  return { test, handleChar, handleBackspace, restart };
}
