"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const lines = [
  '$ agent run "ship an HR policy assistant"',
  "> plan: 4 steps",
  "> read_docs(labor_law.pdf) ok",
  "> build_index(412 chunks) ok",
  "> write_tests() 12 passed",
  "> eval accuracy 0.94, human review on",
  "✓ deployed behind approval gate",
];
const tone = (l: string) => (l[0] === ">" ? "muted" : "accent");

export function AgentBuild() {
  const fig = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = fig.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlay(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure ref={fig} className="panel p-4">
      <figcaption className="sr-only">An AI agent building and shipping a project</figcaption>
      <pre key={run} className={`font-mono text-xs sm:text-sm overflow-x-auto ${play ? "play" : ""}`}>
        {lines.map((l, i) => (
          <span key={i}>
            <span className={`tl ${tone(l)}`} style={{ "--i": i, "--n": l.length } as CSSProperties}>{l}</span>
            {"\n"}
          </span>
        ))}
      </pre>
      <button type="button" className="btn btn-ghost mt-3 !px-3 !py-1 !text-xs" onClick={() => { setPlay(true); setRun((r) => r + 1); }}>Run again</button>
    </figure>
  );
}
