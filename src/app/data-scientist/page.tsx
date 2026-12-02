import type { Metadata } from "next";
import Link from "next/link";
import { dataScientist } from "@/data/data-scientist";
import { business } from "@/data/business";
import { PageHead } from "@/components/Shell";
import { RoadmapShell } from "@/components/RoadmapShell";

export const metadata: Metadata = { title: dataScientist.title, description: dataScientist.description };

export default function Page() {
  return (
    <>
      <PageHead title={dataScientist.title} sub={dataScientist.sub} />
      <RoadmapShell roadmap={dataScientist} biz={business.phases.map((p) => ({ id: p.id, title: p.title }))} />
      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap gap-3 px-4">
        <Link href="/projects" className="btn btn-primary" data-magnetic>View my projects</Link>
        <Link href="/contact" className="btn btn-ghost">Get in touch</Link>
      </div>
    </>
  );
}
