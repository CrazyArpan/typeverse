import { useEffect, useLayoutEffect, useRef } from "react";
import type { Status } from "../hooks/useTypingTest";

interface Props {
  text: string;
  typed: string;
  status: Status;
  lineHeight: number;
  fontFamily: string;
  fontSize: number;
  caret: string;
}

export function TypingArea({ text, typed, status, lineHeight, fontFamily, fontSize, caret }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  // Keep the current line near the top of the three-line window.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el || (status !== "running" && status !== "idle")) return;
    const cur = el.children[typed.length] as HTMLElement | undefined;
    if (!cur) return;
    const line = Math.floor(cur.offsetTop / lineHeight);
    el.style.transform = `translateY(${-Math.max(0, line - 1) * lineHeight}px)`;
  }, [typed, text, lineHeight, status]);

  // Wind effect: each character drifts away, ordered left to right, line by line.
  useEffect(() => {
    if (status !== "blowing") return;
    const el = wrapRef.current;
    if (!el) return;
    const width = el.clientWidth || 600;
    const chars = Array.from(el.children) as HTMLElement[];
    const pos = chars.map((c) => [c.offsetLeft, c.offsetTop] as const);
    chars.forEach((c, i) => {
      const [x, y] = pos[i];
      c.style.setProperty("--dx", `${140 + Math.random() * 180}px`);
      c.style.setProperty("--dy", `${Math.random() * 120 - 70}px`);
      c.style.setProperty("--rot", `${Math.random() * 70 - 35}deg`);
      c.style.animationDelay = `${(x / width) * 900 + (y / lineHeight) * 280 + Math.random() * 160}ms`;
      c.classList.add("blow");
    });
  }, [status, lineHeight]);

  return (
    <div className="box" style={{ height: lineHeight * 3 }}>
      <div
        ref={wrapRef}
        className={`wrap caret-${caret}`}
        style={{ fontFamily, fontSize, lineHeight: `${lineHeight}px` }}
      >
        {text.split("").map((ch, i) => {
          let cls = "c";
          if (i < typed.length) cls = typed[i] === text[i] ? "ok" : "bad";
          if (i === typed.length && status !== "blowing" && status !== "done") cls += " cur";
          return (
            <span key={i} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );
}
