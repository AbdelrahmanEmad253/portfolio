"use client";
import { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { AI_LEVELS, AI_LEVELS_INTRO, LEARNING_RULES, ROADMAP_LINKS, phaseHours, phaseItems, type RoadmapId, type Roadmap } from "@/data/roadmap-types";
import { HoursSelector } from "@/components/HoursSelector";
import { LevelBadge, RoadmapPhase } from "@/components/RoadmapPhase";

type Saved = { done: string[]; known: string[]; pace: 5 | 10 | 20 };
const DEF: Saved = { done: [], known: [], pace: 10 };
const key = (id: RoadmapId) => `roadmap-v3:${id}`;
function read(id: RoadmapId): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(key(id)) ?? "null");
    const strs = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string") : []);
    return { done: strs(v?.done), known: strs(v?.known), pace: [5, 10, 20].includes(v?.pace) ? v.pace : 10 };
  } catch { return DEF; }
}
export function useProgress(id: RoadmapId) {
  const [s, setS] = useState<Saved>(DEF);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setS(read(id)); setReady(true);
    const on = (e: StorageEvent) => { if (e.key === key(id)) setS(read(id)); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, [id]);
  const update = (f: (s: Saved) => Saved) => setS((prev) => {
    const n = f(prev);
    try { localStorage.setItem(key(id), JSON.stringify(n)); } catch {}
    return n;
  });
  return { s, ready, update };
}
export type Progress = ReturnType<typeof useProgress>;

type Props = {
  roadmap: Roadmap;
  biz?: { id: string; title: string }[];
  usedBy?: Record<string, { href: string; label: string }[]>;
};

const go = (phaseId: string, targetId: string) => {
  const d = document.getElementById(phaseId);
  if (d instanceof HTMLDetailsElement) d.open = true;
  const t = document.getElementById(targetId) ?? d;
  t?.scrollIntoView({ block: "start" }); // CSS handles smooth/reduced motion
  (t?.querySelector<HTMLElement>("input,summary") ?? t)?.focus({ preventScroll: true });
  history.replaceState(null, "", `#${phaseId}`);
};

export function RoadmapShell({ roadmap, biz, usedBy }: Props) {
  const isBusiness = roadmap.id === "business";
  const own = useProgress(roadmap.id);
  const other = useProgress("business");
  const bizP = isBusiness ? own : other;
  const { s, ready } = own;
  const { pace } = s;

  // open the phase named in the URL hash (deep links such as /business#metrics)
  useEffect(() => {
    const open = () => {
      let id = "";
      try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
      const d = id ? document.getElementById(id) : null;
      if (d instanceof HTMLDetailsElement) { d.open = true; d.scrollIntoView(); }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const done = new Set(s.done);
  const counted = roadmap.phases.filter((p) => !p.optional && !(isBusiness && s.known.includes(p.id)));
  const total = counted.reduce((a, p) => a + phaseItems(p).length, 0);
  const doneN = counted.reduce((a, p) => a + phaseItems(p).filter((k) => done.has(k)).length, 0);
  const totalH = roadmap.phases.filter((p) => !p.optional).reduce((a, p) => a + phaseHours(p), 0);
  const weeks = Math.ceil(totalH / pace);
  const months = Math.max(1, Math.round(weeks / 4.33));

  const applyLines = roadmap.apply.map((a) => {
    const idx = roadmap.phases.findIndex((p) => p.id === a.after);
    const cum = roadmap.phases.slice(0, idx + 1).filter((p) => !p.optional).reduce((x, p) => x + phaseHours(p), 0);
    return { ...a, n: idx + 1, week: Math.ceil(cum / pace) };
  });

  let next: { phaseId: string; targetId: string; label: string } | undefined;
  for (const p of counted) {
    if (phaseItems(p).every((k) => done.has(k))) continue;
    const t = p.tasks.find((x) => !x.optional && !done.has(`t:${x.id}`));
    next = t
      ? { phaseId: p.id, targetId: `task-${t.id}`, label: t.title }
      : { phaseId: p.id, targetId: `proof-${p.id}`, label: `Proof: ${p.proof.title}` };
    break;
  }
  const first = roadmap.phases[0];
  const allDone = ready && total > 0 && doneN === total;
  const pct = total ? Math.round((doneN / total) * 100) : 0;
  const levels = roadmap.phases.some((p) => p.tasks.some((t) => t.level));

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4">
      <div className="panel flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <HoursSelector pace={pace} onChange={(h) => own.update((x) => ({ ...x, pace: h }))} />
        <div className="min-w-0 basis-full space-y-1">
          <p role="status" className="muted text-sm">
            About {totalH} hours: ~{weeks} weeks (~{months} months) at {pace} h/week. Estimates, not promises.
          </p>
          {applyLines.map((a) => (
            <p key={a.after} className="muted text-sm">Start applying for {a.label} around week {a.week} (after Phase {a.n}).</p>
          ))}
        </div>
        {allDone ? (
          <p className="font-semibold">All phases complete.</p>
        ) : (
          <button type="button" className="btn btn-primary w-full sm:w-auto" disabled={!ready}
            onClick={() => (ready && next ? go(next.phaseId, next.targetId) : go(first.id, first.id))}>
            <Play size={14} aria-hidden />
            {!ready ? "Start" : doneN === 0 || !next ? `Start: Phase 1, ${first.title}` : `Continue: ${next.label}`}
          </button>
        )}
        <div className="min-w-[10rem] flex-1">
          <p className="text-sm">{ready ? `${doneN} of ${total} steps done` : "–"}</p>
          <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
            <div className="h-full bg-[var(--accent2)]" style={{ width: ready ? `${pct}%` : 0 }} />
          </div>
        </div>
        <button type="button" className="btn btn-ghost !px-3 !py-1 text-xs" disabled={!ready}
          onClick={() => { if (confirm("Clear your progress on this roadmap?")) own.update((x) => ({ ...x, done: [], known: [] })); }}>
          <RotateCcw size={12} aria-hidden />Reset
        </button>
      </div>

      <div className="panel p-4 sm:p-5">
        <h2 className="text-lg font-bold">Before you start</h2>
        <ul className="muted mt-2 list-disc space-y-1 pl-5 text-sm">{roadmap.before.map((b) => <li key={b}>{b}</li>)}</ul>
      </div>

      {levels && (
        <div className="panel p-4 sm:p-5">
          <p className="max-w-[70ch] text-sm">{AI_LEVELS_INTRO}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {(Object.keys(AI_LEVELS) as (keyof typeof AI_LEVELS)[]).map((l) => (
              <li key={l} className="space-y-1">
                <LevelBadge level={l} />
                <p className="muted text-sm">{AI_LEVELS[l].why}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="panel p-4">
        <summary className="cursor-pointer font-semibold">How to learn with AI: the rules</summary>
        <ol className="muted mt-3 list-decimal space-y-2 pl-5 text-sm">
          {[...LEARNING_RULES, ...roadmap.rules].map((r) => <li key={r}>{r}</li>)}
        </ol>
      </details>

      {roadmap.market && (
        <details className="panel p-4">
          <summary className="cursor-pointer font-semibold">Market reality and roles</summary>
          <ul className="muted mt-3 list-disc space-y-2 pl-5 text-sm">{roadmap.market.map((m) => <li key={m}>{m}</li>)}</ul>
          {roadmap.entryRoles && <p className="mt-3 text-sm"><b>Entry roles:</b> <span className="muted">{roadmap.entryRoles.join(" · ")}</span></p>}
          {roadmap.fallbackRoles && <p className="mt-1 text-sm"><b>Fallback roles:</b> <span className="muted">{roadmap.fallbackRoles.join(" · ")}</span></p>}
        </details>
      )}

      <div className="mt-8 space-y-4">
        {roadmap.phases.map((p, i) => (
          <RoadmapPhase key={p.id} roadmap={roadmap} p={p} n={i + 1} pace={pace} own={own} bizP={bizP} biz={biz} usedBy={usedBy}
            applyLabel={roadmap.apply.find((a) => a.after === p.id)?.label} isBusiness={isBusiness} />
        ))}
      </div>

      <details className="panel p-4">
        <summary className="cursor-pointer font-semibold">What &lsquo;done&rsquo; means for a portfolio project</summary>
        <ul className="muted mt-3 list-disc space-y-1 pl-5 text-sm">{roadmap.checklist.map((c) => <li key={c}>{c}</li>)}</ul>
      </details>

      {roadmap.tools && (
        <div className="panel p-4 sm:p-5">
          <h2 className="text-lg font-bold">Tools</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {roadmap.tools.map((t) => (
              <div key={t.k} className="flex gap-3"><dt className="w-28 shrink-0 font-semibold">{t.k}</dt><dd className="muted min-w-0 break-words">{t.v}</dd></div>
            ))}
          </dl>
        </div>
      )}

      {roadmap.extras && (
        <div className="panel p-4 sm:p-5">
          <h2 className="text-lg font-bold">{roadmap.extras.title}</h2>
          <p className="muted mt-2 max-w-[70ch] text-sm">{roadmap.extras.note}</p>
          <ul className="mt-3 space-y-1 text-sm">
            {roadmap.extras.links.map((l) => (
              <li key={l.url} className="break-words">
                <a className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}<span className="sr-only"> (opens in a new tab)</span></a>
                {l.note && <span className="muted"> ({l.note})</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="panel p-4 sm:p-5">
        <h2 className="text-lg font-bold">Other roadmaps</h2>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {ROADMAP_LINKS.filter((r) => r.id !== roadmap.id).map((r) => <li key={r.id}><a className="link" href={r.href}>{r.label}</a></li>)}
        </ul>
      </div>
      <p className="muted text-xs">Last reviewed {roadmap.updated}</p>
    </div>
  );
}
