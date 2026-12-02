"use client";
import { useId, useState } from "react";
import { Copy, Sparkles } from "lucide-react";
import { DRAWER_HINT, type Prompt } from "@/data/roadmap-types";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback for insecure contexts / blocked clipboard
    try {
      const t = document.createElement("textarea");
      t.value = text;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function PromptDrawer({ prompts, topics }: { prompts: Prompt[]; topics: string[] }) {
  const [i, setI] = useState(0);
  const [topic, setTopic] = useState(topics[0]);
  const [msg, setMsg] = useState("");
  const id = useId();
  const text = prompts[i].text.replaceAll("{topic}", topic);
  return (
    <details className="rounded-lg border border-[var(--line)] bg-[var(--bg)] text-sm">
      <summary className="flex cursor-pointer items-center gap-1.5 px-3 py-2 font-semibold">
        <Sparkles size={13} aria-hidden className="accent" />Learn with AI
      </summary>
      <div className="space-y-3 px-3 pb-3">
        <p className="muted text-xs">{DRAWER_HINT}</p>
        <div>
          <label htmlFor={id} className="text-xs font-semibold">Topic</label>
          <select id={id} className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] p-2" value={topic} onChange={(e) => { setTopic(e.target.value); setMsg(""); }}>
            {topics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div role="group" aria-label="Prompt type" className="flex flex-wrap gap-2">
          {prompts.map((p, j) => (
            <button key={p.label} type="button" className="chip" aria-pressed={i === j} onClick={() => { setI(j); setMsg(""); }}>
              {p.label}
            </button>
          ))}
        </div>
        <p className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded border border-[var(--line)] bg-[var(--panel)] p-3 text-xs">{text}</p>
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-ghost !px-3 !py-1 text-xs" onClick={async () => setMsg((await copy(text)) ? "Copied" : "Copy failed")}>
            <Copy size={12} aria-hidden />Copy
          </button>
          <span role="status" aria-live="polite" className="muted text-xs">{msg}</span>
        </div>
      </div>
    </details>
  );
}
