"use client";

type Pace = 5 | 10 | 20;

export function HoursSelector({ pace, onChange }: { pace: Pace; onChange: (p: Pace) => void }) {
  return (
    <div role="group" aria-label="Hours per week" className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold">Your pace</span>
      {([5, 10, 20] as const).map((h) => (
        <button key={h} type="button" className="chip !px-3 !py-1 !text-sm" aria-pressed={pace === h} onClick={() => onChange(h)}>
          {h} h/week
        </button>
      ))}
    </div>
  );
}
