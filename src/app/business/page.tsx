import type { Metadata } from "next";
import Link from "next/link";
import { aiEngineer } from "@/data/ai-engineer";
import { dataScientist } from "@/data/data-scientist";
import { business } from "@/data/business";
import { PageHead } from "@/components/Shell";
import { RoadmapShell } from "@/components/RoadmapShell";

export const metadata: Metadata = { title: business.title, description: business.description };

const usedBy: Record<string, { href: string; label: string }[]> = {};
for (const r of [aiEngineer, dataScientist])
  r.phases.forEach((p, i) => p.biz?.forEach((b) =>
    (usedBy[b.id] ??= []).push({ href: `/${r.id}#${p.id}`, label: `${r.title.replace(" Roadmap", "")}, Phase ${i + 1}` })));

export default function Business() {
  return (
    <>
      <PageHead title={business.title} sub={business.sub} />
      <RoadmapShell roadmap={business} usedBy={usedBy} />
      <div className="mx-auto mt-16 max-w-6xl px-4">
        <div className="panel p-6">
          <p className="font-bold">I write one of these lessons every week on LinkedIn.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="https://www.linkedin.com/in/abdelrahmanelsheriff" target="_blank" rel="noreferrer" className="btn btn-primary" data-magnetic>Follow on LinkedIn</a>
            <Link href="/contact" className="btn btn-ghost">Work with me</Link>
          </div>
        </div>
      </div>
    </>
  );
}
