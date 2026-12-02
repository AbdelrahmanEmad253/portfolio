"use client";
import { Award } from "lucide-react";
import type { Phase } from "@/data/roadmap-types";

export function ProofCard({ p, done, toggle, ready }: { p: Phase; done: Set<string>; toggle: (k: string) => void; ready: boolean }) {
  const box = (k: string, text: string, cls: string) => (
    <label key={k} className={cls}>
      <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" checked={done.has(k)} disabled={!ready} onChange={() => toggle(k)} />
      {text}
    </label>
  );
  return (
    <section id={`proof-${p.id}`} aria-labelledby={`ph-${p.id}`} className="scroll-mt-24 rounded-lg border border-[var(--accent)] bg-[var(--bg)] p-4">
      <h3 id={`ph-${p.id}`} className="flex flex-wrap items-center gap-2 font-bold">
        <Award size={16} aria-hidden className="accent" />Proof: {p.proof.title}
        <span className="muted text-sm font-normal">~{p.proof.hours} h</span>
      </h3>
      <p className="mt-2 text-sm">{p.proof.deliverable}</p>
      <fieldset className="mt-3">
        <legend className="text-sm font-semibold">Done when</legend>
        {p.proof.doneTest.map((t, i) => box(`d:${p.id}:${i}`, t, "flex items-start gap-2 py-1.5 text-sm"))}
      </fieldset>
      {box(`n:${p.id}`, "I redid the core step with AI off", "mt-2 flex items-start gap-2 border-t border-[var(--line)] pt-3 text-sm")}
    </section>
  );
}
