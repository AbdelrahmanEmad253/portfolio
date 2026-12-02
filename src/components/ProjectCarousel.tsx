"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProjectCard } from "./ProjectCard";
import type { Project } from "@/data/projects";

const SPEED = 0.012; // degrees per ms: a full turn in 30 s

export function ProjectCarousel({ items, children }: { items: Project[]; children: ReactNode }) {
  const [on, setOn] = useState(false);
  const [paused, setPaused] = useState(false); // spins on its own until the cursor or keyboard focus lands on it
  const [front, setFront] = useState(0);
  const ring = useRef<HTMLDivElement>(null);
  const turn = useRef(0); // degrees, unbounded so the ring never spins backwards
  const n = items.length;
  const step = 360 / n;

  const apply = useCallback((spinning: boolean) => {
    ring.current?.classList.toggle("spin", spinning); // "spin" = no CSS transition, we animate every frame
    ring.current?.style.setProperty("--turn", String(turn.current));
    setFront((((Math.round(turn.current / step) % n) + n) % n));
  }, [n, step]);

  useEffect(() => {
    setOn(matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 1024px)").matches);
  }, []);

  useEffect(() => {
    if (!on) return;
    if (paused) { turn.current = Math.round(turn.current / step) * step; apply(false); return; } // ease onto the nearest card
    let raf = 0, last = performance.now();
    const tick = (t: number) => { turn.current += (t - last) * SPEED; last = t; apply(true); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, paused, step, apply]);

  if (!on) return <>{children}</>;
  const go = (d: number) => { turn.current = Math.round(turn.current / step) * step + d * step; apply(false); };
  const r = Math.round(160 / Math.tan(Math.PI / n) + 40); // px, computed in JS to avoid CSS tan() support issues
  return (
    <section
      role="region" aria-roledescription="carousel" aria-label="Projects"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); }}
    >
      <div className="cyl">
        <div ref={ring} className="cyl-ring" style={{ "--n": n, "--r": `${r}px`, "--turn": 0 } as React.CSSProperties}>
          {items.map((p, i) => (
            <div key={p.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}
              inert={paused && i !== front} className={`cyl-face ${i === front ? "front" : ""}`} style={{ "--i": i } as React.CSSProperties}>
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
