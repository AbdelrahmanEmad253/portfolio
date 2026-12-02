export type RoadmapId = "ai-engineer" | "data-scientist" | "business";
export type AiMode = "use" | "limit" | "avoid";
export type AiLevel = "no-ai" | "ai-explain" | "tradeoffs";

export type Link = { label: string; url: string; note?: string }; // url: "https://..." or internal "/business#metrics"
export type Book = { title: string; author: string; url: string };   // publisher/author page only

export type Task = {
  id: string;            // kebab-case, unique within the roadmap
  title: string;
  hours: number;
  do: string[];          // 1-5 short items, rendered as text (not checkboxes)
  link: Link;            // the ONE primary resource
  more?: Link[];         // max 2, behind "More resources"
  level?: AiLevel;       // AI Engineer + Data Scientist only
  optional?: boolean;    // not counted in progress
};

export type Proof = { title: string; hours: number; deliverable: string; doneTest: [string, string, string] };
export type BizLink = { id: string; why: string };               // id = a business phase id
export type InterviewFormat = { name: string; what: string; prep: string };

export type Phase = {
  id: string;            // kebab-case, unique in roadmap, used as #anchor
  title: string;
  outcome: string;       // one sentence, shown collapsed
  why: string;
  tasks: Task[];         // 3-6
  proof: Proof;
  ai: { mode: AiMode; note: string };
  aiTip: string;
  biz?: BizLink[];
  job?: string;          // job-search action for this phase
  book?: Book;
  formats?: InterviewFormat[];
  cvBullets?: string[];
  optional?: boolean;    // whole phase excluded from totals/next step
};

export type Prompt = { label: string; text: string }; // text contains {topic}

export type Roadmap = {
  id: RoadmapId;
  title: string;         // e.g. "AI Engineer Roadmap"
  sub: string;           // PageHead subtitle
  description: string;   // meta description, <= 160 chars
  updated: "2026-12";
  before: string[];      // "Before you start" bullets
  rules: string[];       // role-specific, appended after LEARNING_RULES
  prompts: Prompt[];     // exactly 5
  phases: Phase[];
  apply: { after: string; label: string }[]; // after = phase id; [] for business
  checklist: string[];   // "What done means" for a portfolio artifact
  entryRoles?: string[];
  fallbackRoles?: string[];
  market?: string[];
  tools?: { k: string; v: string }[];
  extras?: { title: string; note: string; links: Link[] };
};

export const AI_LEVELS_INTRO =
  "AI can write most of this code. You still learn it, because interviews test it live and you can't supervise code you can't read. Each skill has a level:";
export const AI_LEVELS: Record<AiLevel, { label: string; why: string }> = {
  "no-ai": { label: "Write it without AI", why: "Interviews test this live with no assistant. Practise until it's automatic." },
  "ai-explain": { label: "With AI, explain every line", why: "AI may write it. You read every diff and can explain each line before you commit." },
  tradeoffs: { label: "Explain the trade-offs", why: "Tested in conversation: know when and why, not just how." },
};

export const LEARNING_RULES = [
  "Attempt first: 15 minutes (or one failing test) on your own before you ask AI. Write your attempt down.",
  "Predict before you run: write the expected output (shape, row count, one value or status code) before running any code or query, yours or AI's.",
  "Read every diff. Never commit or run code you can't explain line by line. Your commit message says why, in your own words.",
  "Numbers come from code you executed or a source you opened, never from a model's prose. Anything else is labelled 'assumption'.",
  "Verify against sources: check APIs against official docs and facts against the primary source. Ask AI for sources, then open them.",
  "One no-AI drill a day (30 minutes) and a weekly AI-off test: redo one earlier task with AI off. If you can't, review it before moving on.",
  "Keep a mistakes.md: wrong answers and AI errors you caught. Re-read it weekly; it's also interview material.",
  "Never paste private, customer or employer data or secrets into an AI tool. Use public or synthetic data.",
  "Never invent experience or metrics on a CV. You must defend every line.",
];
export const DRAWER_HINT =
  "Attempt first and paste your own work, not the assignment. Predict before you run. Numbers come from code you ran or a source you opened.";
export const ROADMAP_LINKS: { id: RoadmapId; href: string; label: string }[] = [
  { id: "ai-engineer", href: "/ai-engineer", label: "AI Engineer Roadmap" },
  { id: "data-scientist", href: "/data-scientist", label: "Data Scientist Roadmap" },
  { id: "business", href: "/business", label: "Business Foundations" },
];

export const phaseHours = (p: Phase) =>
  p.tasks.reduce((a, t) => a + (t.optional ? 0 : t.hours), 0) + p.proof.hours;
export const phaseItems = (p: Phase) => [
  ...p.tasks.filter((t) => !t.optional).map((t) => `t:${t.id}`),
  ...p.proof.doneTest.map((_, i) => `d:${p.id}:${i}`),
  `n:${p.id}`,
];
