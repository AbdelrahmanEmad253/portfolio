"use client";
import { Fragment } from "react";
import { Ban, BookOpen, Briefcase, Check, ChevronDown, CircleCheck, ExternalLink, MessagesSquare, PenLine, Scale, TriangleAlert } from "lucide-react";
import { AI_LEVELS, phaseHours, phaseItems, type AiLevel, type AiMode, type Link, type Phase, type Roadmap, type Task } from "@/data/roadmap-types";
import { ProofCard } from "@/components/ProofCard";
import { PromptDrawer } from "@/components/PromptDrawer";
import type { Progress } from "@/components/RoadmapShell";

const flip = (a: string[], k: string) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]);

const MODES: Record<AiMode, { cls: string; Icon: typeof Ban; text: string }> = {
  use: { cls: "ai-use", Icon: CircleCheck, text: "AI: use it" },
  limit: { cls: "ai-limit", Icon: TriangleAlert, text: "AI: limit it" },
  avoid: { cls: "ai-avoid", Icon: Ban, text: "AI: avoid for now" },
};
const LEVELS: Record<AiLevel, { cls: string; Icon: typeof Ban }> = {
  "no-ai": { cls: "lvl-noai", Icon: PenLine },
  "ai-explain": { cls: "lvl-explain", Icon: MessagesSquare },
  tradeoffs: { cls: "lvl-tradeoffs", Icon: Scale },
};

export function AiModeBadge({ mode }: { mode: AiMode }) {
  const { cls, Icon, text } = MODES[mode];
  return <span className={`chip ${cls}`}><Icon size={12} aria-hidden />{text}</span>;
}
export function LevelBadge({ level }: { level: AiLevel }) {
  const { cls, Icon } = LEVELS[level];
  return <span className={`chip ${cls}`}><Icon size={12} aria-hidden />{AI_LEVELS[level].label}</span>;
}

function ExtLink({ l }: { l: Link }) {
  return (
    <>
      {l.url.startsWith("/") ? (
        <a className="link" href={l.url}>{l.label}</a>
      ) : (
        <a className="link inline-flex items-center gap-1" href={l.url} target="_blank" rel="noreferrer">
          {l.label}<ExternalLink size={12} aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {l.note && <span className="muted"> ({l.note})</span>}
    </>
  );
}

function TaskRow({ t, done, toggle, ready }: { t: Task; done: Set<string>; toggle: (k: string) => void; ready: boolean }) {
  return (
    <li id={`task-${t.id}`} className="scroll-mt-24 rounded-lg border border-[var(--line)] p-3">
      <div className="flex items-start gap-3">
        <input id={`c-${t.id}`} type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
          checked={done.has(`t:${t.id}`)} disabled={!ready} onChange={() => toggle(`t:${t.id}`)} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`c-${t.id}`} className="cursor-pointer font-semibold">{t.title}</label>
          <div className="mt-1 flex flex-wrap gap-2">
            <span className="chip">~{t.hours} h</span>
            {t.level && <LevelBadge level={t.level} />}
            {t.optional && <span className="chip">Optional</span>}
          </div>
          <p className="muted mt-2 text-sm">{t.do.join(" · ")}</p>
          <p className="mt-2 break-words text-sm"><ExtLink l={t.link} /></p>
          {t.more && t.more.length > 0 && (
            <details className="mt-1 text-sm">
              <summary className="muted cursor-pointer text-xs">More resources ({t.more.length})</summary>
              <ul className="mt-1 space-y-1">
                {t.more.map((l) => <li key={l.url} className="break-words"><ExtLink l={l} /></li>)}
              </ul>
            </details>
          )}
        </div>
      </div>
    </li>
  );
}

type Props = {
  roadmap: Roadmap;
  p: Phase;
  n: number;
  pace: number;
  own: Progress;
  bizP: Progress;
  biz?: { id: string; title: string }[];
  usedBy?: Record<string, { href: string; label: string }[]>;
  applyLabel?: string;
  isBusiness: boolean;
};

export function RoadmapPhase({ roadmap, p, n, pace, own, bizP, biz, usedBy, applyLabel, isBusiness }: Props) {
  const { s, ready } = own;
  const done = new Set(s.done);
  const known = isBusiness && s.known.includes(p.id);
  const items = phaseItems(p);
  const doneN = items.filter((k) => done.has(k)).length;
  const hours = phaseHours(p);
  const toggle = (k: string) => own.update((x) => ({ ...x, done: flip(x.done, k) }));
  const used = usedBy?.[p.id];
  return (
    <details id={p.id} className="panel group scroll-mt-24">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">
          <p className="muted stat text-sm">Phase {n} · ~{hours} h · ~{Math.ceil(hours / pace)} wk</p>
          <h2 className="mt-1 text-xl font-bold sm:text-2xl">{p.title}</h2>
          <p className="muted mt-1 max-w-[70ch] text-sm">{p.outcome}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <AiModeBadge mode={p.ai.mode} />
            {p.optional ? <span className="chip">Optional</span> : ready && <span className="chip">{doneN}/{items.length} done</span>}
            {applyLabel && <span className="chip"><Briefcase size={12} aria-hidden />Start applying: {applyLabel}</span>}
            {known && <span className="chip"><Check size={12} aria-hidden />Known, skipped</span>}
          </div>
        </div>
        <ChevronDown size={20} aria-hidden className="mt-1 shrink-0 motion-safe:transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-6 border-t border-[var(--line)] p-5">
        {isBusiness && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="chip !px-3 !py-1 !text-sm" aria-pressed={known} disabled={!ready}
              onClick={() => own.update((x) => ({ ...x, known: flip(x.known, p.id) }))}>
              <Check size={12} aria-hidden />I already know this
            </button>
            <span className="muted text-xs">Skipped modules stay here but leave your progress count.</span>
          </div>
        )}
        <p className="max-w-[70ch]">{p.why}</p>
        <p className="text-sm"><b>AI policy:</b> <span className="muted">{p.ai.note}</span></p>
        <div>
          <h3 className="font-bold">Tasks</h3>
          <ul className="mt-2 space-y-3">
            {p.tasks.map((t) => <TaskRow key={t.id} t={t} done={done} toggle={toggle} ready={ready} />)}
          </ul>
        </div>
        <ProofCard p={p} done={done} toggle={toggle} ready={ready} />
        <PromptDrawer prompts={roadmap.prompts} topics={[p.title, ...p.tasks.map((t) => t.title)]} />
        <p className="text-sm"><b>Try this:</b> <span className="muted">{p.aiTip}</span></p>
        {p.biz && biz && (
          <div>
            <h3 className="font-bold">Pair with Business Foundations</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {p.biz.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <a className="link" href={`/business#${b.id}`}>{biz.find((x) => x.id === b.id)?.title ?? b.id}</a>
                  <span className="muted">{b.why}</span>
                  <button type="button" className="chip" aria-pressed={bizP.s.known.includes(b.id)} disabled={!bizP.ready}
                    onClick={() => bizP.update((x) => ({ ...x, known: flip(x.known, b.id) }))}>
                    I already know this
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {used && (
          <p className="text-sm">
            <b>Used by:</b>{" "}
            {used.map((u, i) => <Fragment key={u.href}>{i > 0 && " · "}<a className="link" href={u.href}>{u.label}</a></Fragment>)}
          </p>
        )}
        {p.job && <p className="text-sm"><b>Job search:</b> <span className="muted">{p.job}</span></p>}
        {p.formats && (
          <div>
            <h3 className="font-bold">Interview formats</h3>
            <dl className="mt-2 space-y-2 text-sm">
              {p.formats.map((f) => (
                <div key={f.name} className="rounded-lg border border-[var(--line)] p-3">
                  <dt className="font-bold">{f.name}</dt>
                  <dd className="muted">{f.what} Prep: {f.prep}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {p.cvBullets && (
          <div>
            <h3 className="font-bold">CV bullet patterns (fill in only numbers you measured)</h3>
            <ul className="muted mt-2 list-disc space-y-1 pl-5 text-sm">{p.cvBullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        )}
        {p.book && (
          <p className="text-sm">
            <BookOpen size={14} aria-hidden className="mr-1 inline" />Optional, buy or borrow:{" "}
            <ExtLink l={{ label: p.book.title, url: p.book.url }} /> by {p.book.author}
          </p>
        )}
      </div>
    </details>
  );
}
