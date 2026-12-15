import { shortDate } from "../lib/format";
import type { Property } from "../types";

export function Milestones({ items }: { items: Property["milestones"] }) {
  const currentIdx = items.findIndex((m) => !m.done);
  return (
    <ol className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-7">
      {items.map((m, i) => {
        const current = i === currentIdx;
        return (
          <li key={m.title} className="relative pt-4">
            <span
              className={`absolute inset-x-0 top-0 h-1 rounded-full ${m.done ? "bg-accent" : current ? "bg-accent/35" : "bg-line"}`}
            />
            <p className={`text-sm font-semibold leading-snug ${m.done || current ? "" : "text-muted"}`}>{m.title}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">
              {m.done ? "Done" : current ? "Next" : "Planned"} · {shortDate(m.date)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
