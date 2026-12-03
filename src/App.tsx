import { useEffect, useState } from "react";
import { CARETS, FONTS, MODES, THEMES, type ModeKey } from "./lib/content";
import { accuracy, countSentences, fmtTime, loadStore, netWpm, type HistoryEntry } from "./lib/stats";
import { useTypingTest } from "./hooks/useTypingTest";
import { TypingArea } from "./components/TypingArea";
import { Chart } from "./components/Chart";

export default function App() {
  const [mode, setMode] = useState<ModeKey>("time30");
  const [punct, setPunct] = useState(false);
  const [strict, setStrict] = useState(false);
  const [sound, setSound] = useState(false);
  const [live, setLive] = useState(true);
  const [fontIdx, setFontIdx] = useState(0);
  const [size, setSize] = useState(24);
  const [caretIdx, setCaretIdx] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [customText, setCustomText] = useState("");

  const { test, handleChar, handleBackspace, restart } = useTypingTest({ mode, punct, strict, sound, customText });

  const cfg = MODES[mode];
  const theme = THEMES[themeIdx];
  const font = FONTS[fontIdx];
  const caret = CARETS[caretIdx];
  const lineHeight = Math.round(size * 1.5);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Tab" || e.key === "Escape") {
        e.preventDefault();
        restart();
        return;
      }
      if (test.status === "done") {
        if (e.key === "Enter") {
          e.preventDefault();
          restart();
        }
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        handleChar(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [test.status, restart, handleChar, handleBackspace]);

  const chooseMode = (k: ModeKey) => {
    if (k === "custom") {
      const t = window.prompt("Paste or type the text to practice:", customText);
      if (t === null) return;
      setCustomText(t.replace(/\s+/g, " ").trim() || customText);
    }
    if (k === mode) restart();
    else setMode(k);
  };

  const elapsed = test.elapsed;
  const liveWpm = netWpm(test.typed, test.text, Math.max(elapsed, 1));
  const liveAcc = accuracy(test.keys, test.misses);
  const progress =
    cfg.kind === "time"
      ? `time ${fmtTime(Math.max(0, cfg.n - elapsed))}`
      : cfg.kind === "sentences"
        ? `sentences ${countSentences(test.text, test.typed)}/${cfg.n}`
        : `progress ${Math.round((test.typed.length / test.text.length) * 100)}%`;

  const history: HistoryEntry[] = loadStore().history;

  return (
    <>
      <div className="blob a" />
      <div className="blob b" />

      <header className="top">
        <div className="logo">typeverse</div>
        <button className="ghost" onClick={() => setThemeIdx((themeIdx + 1) % THEMES.length)}>
          theme · {theme}
        </button>
      </header>

      <main className="app">
        <div className="modes">
          {(Object.keys(MODES) as ModeKey[]).map((k) => (
            <button key={k} className={`ghost${k === mode ? " on" : ""}`} onClick={() => chooseMode(k)}>
              {MODES[k].label}
            </button>
          ))}
        </div>

        <div className="bar">
          <span className="lbl">font</span>
          <button className="ghost" onClick={() => setFontIdx((fontIdx + 1) % FONTS.length)}>{font.name}</button>
          <span className="lbl">size</span>
          <button className="ghost" onClick={() => setSize(Math.max(16, size - 2))}>−</button>
          <button className="ghost" onClick={() => setSize(Math.min(40, size + 2))}>+</button>
          <span className="lbl">caret</span>
          <button className="ghost" onClick={() => setCaretIdx((caretIdx + 1) % CARETS.length)}>{caret}</button>
        </div>

        <div className="bar">
          <Toggle label="punctuation" on={punct} set={setPunct} />
          <Toggle label="strict" on={strict} set={setStrict} />
          <Toggle label="sound" on={sound} set={setSound} />
          <Toggle label="live stats" on={live} set={setLive} />
        </div>

        <div className="stats" style={{ visibility: live ? "visible" : "hidden" }}>
          <span>{progress}</span>
          <span>wpm <b>{liveWpm}</b></span>
          <span>acc <b>{liveAcc}%</b></span>
        </div>

        {test.status !== "done" && (
          <>
            <TypingArea
              text={test.text}
              typed={test.typed}
              status={test.status}
              lineHeight={lineHeight}
              fontFamily={font.stack}
              fontSize={size}
              caret={caret}
            />
            {test.status === "idle" && <div className="hint">Start typing. Tab or Esc restarts.</div>}
          </>
        )}

        {test.status === "done" && test.result && (
          <section className="result">
            <div className="grid">
              <Card value={test.result.wpm} label="wpm" />
              <Card value={test.result.raw} label="raw" />
              <Card value={`${test.result.acc}%`} label="accuracy" />
              <Card value={`${test.result.con}%`} label="consistency" />
              <Card value={`${test.result.correct} / ${test.result.keys}`} label="correct / keys" />
            </div>
            <div className="pb">{test.result.pb}</div>
            <Chart data={test.result.chart} />
            <button className="btn" onClick={restart}>Next test</button>
          </section>
        )}

        {history.length > 0 && (
          <section className="hist">
            <h3>recent</h3>
            {history.map((h) => (
              <div className="row" key={h.t}>
                <span>{MODES[h.mode as ModeKey]?.label ?? h.mode}</span>
                <span>{h.wpm} wpm</span>
                <span>{h.acc}%</span>
                <span>{new Date(h.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </div>
            ))}
          </section>
        )}
      </main>

      <footer>progress is saved on this device</footer>
    </>
  );
}

function Card({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="card">
      <div className="v">{value}</div>
      <div className="k">{label}</div>
    </div>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button className={`ghost${on ? " on" : ""}`} onClick={() => set(!on)}>
      {label}
    </button>
  );
}
