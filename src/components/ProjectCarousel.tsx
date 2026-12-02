"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProjectCard } from "./ProjectCard";
import type { Project } from "@/data/projects";

export function ProjectCarousel({ items, children }: { items: Project[]; children: ReactNode }) {
  const [on, setOn] = useState(false);
  const [k, setK] = useState(0); // unbounded step counter so the ring never spins backwards
  const [paused, setPaused] = useState(false); // spins on its own until the cursor or keyboard focus lands on it
  useEffect(() => {
    setOn(matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 1024px)").matches);
  }, []);
  useEffect(() => {
    if (!on || paused) return;
    const t = setInterval(() => setK((x) => x + 1), 2600);
    return () => clearInterval(t);
  }, [on, paused]);
  if (!on) return <>{children}</>;
  const n = items.length;
  const front = ((k % n) + n) % n;
  const go = (d: number) => setK((x) => x + d);
  const r = Math.round(160 / Math.tan(Math.PI / n) + 40); // px, computed in JS to avoid CSS tan() support issues
  return (
    <section
      role="region" aria-roledescription="carousel" aria-label="Projects"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); }}
    >
      <div className="cyl">
        <div className="cyl-ring" style={{ "--n": n, "--r": `${r}px`, "--turn": (k * 360) / n } as React.CSSProperties}>
          {items.map((p, i) => (
            <div key={p.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}
              inert={i !== front} className={`cyl-face ${i === front ? "front" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <ProjectCard p={p} className="h-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" className="btn btn-ghost" aria-label="Previous project" onClick={() => go(-1)}><ChevronLeft size={18} aria-hidden /></button>
        <Link href="/projects" className="link text-sm">See all projects</Link>
        <button type="button" className="btn btn-ghost" aria-label="Next project" onClick={() => go(1)}><ChevronRight size={18} aria-hidden /></button>
      </div>
      <p role="status" aria-live={paused ? "polite" : "off"} className="sr-only">{front + 1} of {n}: {items[front].title}</p>
    </section>
  );
}
