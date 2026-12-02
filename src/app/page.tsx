import Link from "next/link";
import { ArrowUpRight, Bot, Briefcase, Database, FileText, School, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import { site, roles, pillars } from "@/data/site";
import { projects } from "@/data/projects";
import { aiEngineer } from "@/data/ai-engineer";
import { dataScientist } from "@/data/data-scientist";
import { business } from "@/data/business";
import { ProjectGrid } from "@/components/ProjectGrid";
import { RoleCycler } from "@/components/RoleCycler";
import { Portrait } from "@/components/Portrait";
import { AgentBuild } from "@/components/AgentBuild";
import { ProjectCarousel } from "@/components/ProjectCarousel";

const roleIcon: Record<string, LucideIcon> = { Cycls: Bot, "BB Strategy": Briefcase, "Arabian Academy": School };
const roleSpan = ["md:col-span-4", "md:col-span-2", "md:col-span-6"];
const pillarIcon: LucideIcon[] = [ShieldCheck, Database, Target];
const stack = [...new Set(projects.flatMap((p) => p.stack))];
const headline = "I build AI agents that understand the business.".split(" ");

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  const applyIdx = aiEngineer.phases.findIndex((p) => p.id === aiEngineer.apply[0].after) + 1;
  return (
    <>
      <section className="relative overflow-hidden" data-goo>
        <div className="goo" aria-hidden><i /><i /><i /></div>
        <svg width="0" height="0" aria-hidden className="absolute"><filter id="goo"><feGaussianBlur stdDeviation="18" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 28 -12" /></filter></svg>
        <div className="relative mx-auto grid max-w-6xl items-end gap-12 px-4 pt-16 pb-16 md:grid-cols-[1.7fr_1fr]">
          <div>
            <h1 className="display text-5xl sm:text-7xl lg:text-8xl" aria-label={headline.join(" ")}>
              {headline.map((w, i) => (
                <span key={i} aria-hidden className="rise mr-[.25em] inline-block" style={{ "--i": i } as React.CSSProperties}>{w}</span>
              ))}
            </h1>
            <div className="rise mt-8" style={{ "--i": 9 } as React.CSSProperties}><RoleCycler /></div>
            <p className="muted rise mt-6 max-w-[60ch] text-lg leading-relaxed" style={{ "--i": 10 } as React.CSSProperties}>{site.intro}</p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--i": 11 } as React.CSSProperties}>
              <Link href="/projects" data-magnetic className="btn btn-primary">See my work</Link>
              <a href={site.resumeAI} className="btn btn-ghost"><FileText size={16} aria-hidden />Open resume (AI Eng)</a>
              <a href={site.resumeDS} className="btn btn-ghost"><FileText size={16} aria-hidden />Open resume (Data Sci)</a>
            </div>
          </div>
          <div className="rise mx-auto w-full max-w-xs md:max-w-none" style={{ "--i": 4 } as React.CSSProperties}>
            <Portrait priority />
          </div>
        </div>
      </section>

      <div className="marquee">
        <ul className="marquee-track" aria-label="Tools and technologies used across my projects">
          {[0, 1].map((k) => stack.map((s) => (
            <li key={`${k}${s}`} aria-hidden={k ? true : undefined} className={`muted mx-5 my-4 whitespace-nowrap text-sm ${k ? "marq-dup" : ""}`}>{s}</li>
          )))}
        </ul>
      </div>

      <section className="mx-auto mt-20 grid max-w-6xl gap-4 px-4 md:grid-cols-6">
        {roles.map((r, i) => {
          const Icon = roleIcon[r.org] ?? Briefcase;
          return (
            <div key={r.org} className={`panel reveal p-6 ${roleSpan[i % 3]}`}>
              <span className="ico"><Icon size={20} aria-hidden /></span>
              <p className="muted mt-4 text-xs">{r.when}</p>
              <h2 className="text-2xl font-bold">{r.org}</h2>
              <p className="accent text-sm">{r.title}</p>
              <p className="muted mt-3 max-w-[60ch] text-sm">{r.line}</p>
            </div>
          );
        })}
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className="display reveal text-4xl sm:text-5xl">How I work</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {pillars.map((p, i) => {
            const Icon = pillarIcon[i];
            return (
              <div key={p.title}>
                <Icon size={22} aria-hidden className="accent" />
                <h3 className="mt-3 text-lg font-bold">{p.title}</h3>
                <p className="muted mt-2 text-sm leading-relaxed">{p.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-24">
        <div className="reveal grid items-end gap-8 md:grid-cols-2">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Selected work</h2>
            <p className="muted mt-3 text-sm">Industry work is under NDA, so it&apos;s described without client or product names.</p>
          </div>
          <AgentBuild />
        </div>
        <div className="mt-8">
          <ProjectCarousel items={projects}>
          <ProjectGrid
            items={featured} bento
            extra={
              <Link href="/projects" className="tile-accent flex flex-col justify-between gap-6 p-6 md:col-span-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="stat text-5xl font-bold">{projects.length} projects</span>
                  <ArrowUpRight size={28} aria-hidden />
                </div>
                <div>
                  <p className="text-lg font-semibold">See all projects</p>
                  <div className="mt-3 flex flex-wrap gap-2">{stack.slice(0, 5).map((s) => <span key={s} className="chip">{s}</span>)}</div>
                </div>
              </Link>
            }
          />
          </ProjectCarousel>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pt-24 md:grid-cols-3">
        <Link href="/ai-engineer" className="panel reveal p-8 hover:border-[var(--fg)]">
          <h3 className="display text-3xl">AI Engineer Roadmap</h3>
          <p className="muted mt-3 text-sm">{aiEngineer.phases.length} phases: software engineering first, then LLM apps with evals, RAG, agents and production. Start applying after Phase {applyIdx}.</p>
        </Link>
        <Link href="/data-scientist" className="panel reveal p-8 hover:border-[var(--fg)]">
          <h3 className="display text-3xl">Data Scientist Roadmap</h3>
          <p className="muted mt-3 text-sm">{dataScientist.phases.length} phases: analyst first, then data scientist. SQL, statistics, dashboards, experiments and honest machine learning.</p>
        </Link>
        <Link href="/business" className="panel reveal p-8 hover:border-[var(--fg)]">
          <h3 className="display text-3xl">Business Foundations</h3>
          <p className="muted mt-3 text-sm">{business.phases.length} modules: money, marketing and sales, domains, framing, metrics, risk and the business case. Pairs with both roadmaps.</p>
        </Link>
      </section>
    </>
  );
}
